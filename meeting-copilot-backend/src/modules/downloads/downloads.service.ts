import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import * as path from 'path';
import * as fs from 'fs';
import { promisify } from 'util';
import * as crypto from 'crypto';
import { Model, Types } from 'mongoose';

import {
  DownloadEvent,
  DownloadEventDocument,
} from '../../database/schemas/download-event.schema';

const stat = promisify(fs.stat);
const readFile = promisify(fs.readFile);

export interface ReleaseInfo {
  fileName: string;
  filePath: string;
  fileSize: number;
  mimeType: string;
  platform: string;
  version: string;
  downloadCount?: number;
  sha512?: string;
  releaseDate?: string;
  changelog?: string;
  releaseNotes?: string;
}

export interface UpdateCheckResponse {
  hasUpdate: boolean;
  currentVersion: string;
  latestVersion: string;
  releaseDate?: string;
  changelog?: string;
  releaseNotes?: string;
  downloadUrl?: string;
  fileSize?: number;
  sha512?: string;
  critical?: boolean;
  minimumVersion?: string;
}

export interface PlatformUpdateInfo {
  platform: string;
  version: string;
  url: string;
  sha512: string;
  size: number;
  releaseDate: string;
  changelog?: string;
  releaseNotes?: string;
}

export interface VersionInfo {
  version: string;
  releaseDate: string;
  changelog?: string;
  releaseNotes?: string;
  platforms: PlatformUpdateInfo[];
}

export interface DownloadStats {
  totalDownloads: number;
  downloadsByPlatform: Record<string, number>;
  downloadsBySource?: Record<string, number>;
  popularFiles: Array<{
    fileName: string;
    platform: string;
    downloads: number;
  }>;
}

interface DownloadMetadata {
  source?: string;
  version?: string;
  arch?: string;
  url?: string;
  ip?: string;
  userId?: string;
  eventType?: 'trigger' | 'served';
  metadata?: Record<string, any>;
}

@Injectable()
export class DownloadsService {
  private readonly logger = new Logger(DownloadsService.name);
  private readonly releasesPath: string;
  
  // Current version configuration - should be loaded from config or database
  private readonly currentVersion = '1.1.0';
  private readonly supportedPlatforms = ['mac', 'windows', 'linux'];

  constructor(
    @InjectModel(DownloadEvent.name)
    private readonly downloadEventModel: Model<DownloadEventDocument>,
  ) {
    // Path to the backend releases directory
    this.releasesPath = path.join(
      process.cwd(),
      'uploads',
      'releases',
    );
  }

  /**
   * Enhanced check for updates with platform-specific support
   */
  async checkForUpdates(
    currentVersion: string,
    platform?: string,
    arch?: string
  ): Promise<UpdateCheckResponse> {
    try {
      this.logger.log(`Checking updates for version ${currentVersion}, platform: ${platform}, arch: ${arch}`);
      
      const latestVersion = await this.getLatestVersion();
      const hasUpdate = this.isNewerVersion(latestVersion, currentVersion);
      
      if (!hasUpdate) {
        return {
          hasUpdate: false,
          currentVersion,
          latestVersion: currentVersion,
        };
      }

      // Get platform-specific update info
      const updateInfo = await this.getPlatformUpdateInfo(platform, arch);
      
      if (!updateInfo) {
        this.logger.warn(`No update available for platform: ${platform}-${arch}`);
        return {
          hasUpdate: false,
          currentVersion,
          latestVersion: currentVersion,
        };
      }

      // Load release metadata
      const releaseMetadata = await this.getReleaseMetadata(latestVersion);
      
      return {
        hasUpdate: true,
        currentVersion,
        latestVersion,
        releaseDate: releaseMetadata.releaseDate,
        changelog: releaseMetadata.changelog,
        releaseNotes: releaseMetadata.releaseNotes,
        downloadUrl: updateInfo.downloadUrl,
        fileSize: updateInfo.fileSize,
        sha512: updateInfo.sha512,
        critical: releaseMetadata.critical || false,
        minimumVersion: releaseMetadata.minimumVersion,
      };
      
    } catch (error) {
      this.logger.error(`Error checking for updates: ${error.message}`);
      return {
        hasUpdate: false,
        currentVersion,
        latestVersion: currentVersion,
      };
    }
  }

  /**
   * Get the latest version available
   */
  async getLatestVersion(): Promise<string> {
    try {
      // Check for the latest version from available files
      const files = fs.readdirSync(this.releasesPath).filter(file => 
        file.match(/meeting-copilot-(\d+\.\d+\.\d+)/)
      );
      
      if (files.length === 0) {
        return this.currentVersion;
      }
      
      const versions = files.map(file => this.extractVersionFromFileName(file))
        .filter(version => version !== '1.0.0') // Filter out default version
        .sort((a, b) => this.compareVersions(b, a)); // Sort descending
      
      return versions[0] || this.currentVersion;
    } catch (error) {
      this.logger.error(`Error getting latest version: ${error.message}`);
      return this.currentVersion;
    }
  }

  /**
   * Get platform-specific update information
   */
  async getPlatformUpdateInfo(platform?: string, arch?: string): Promise<{
    downloadUrl: string;
    fileSize: number;
    sha512: string;
  } | null> {
    try {
      if (!platform) {
        return null;
      }
      
      const latestVersion = await this.getLatestVersion();
      
      const fileName = this.getPlatformFileName(platform, arch, latestVersion);
      const filePath = path.join(this.releasesPath, fileName);
      
      if (!fs.existsSync(filePath)) {
        this.logger.warn(`File not found: ${fileName}, searching for platform files...`);
        const platformFile = await this.findPlatformFile(platform, arch);
        if (!platformFile) {
          this.logger.warn(`No file found for platform: ${platform}, arch: ${arch}`);
          return null;
        }
        
        const stats = await stat(platformFile.filePath);
        const sha512 = await this.calculateSHA512(platformFile.filePath);
        
        return {
          downloadUrl: `/api/downloads/latest/${this.getPlatformKey(platform, arch)}`,
          fileSize: stats.size,
          sha512,
        };
      }
      
      const stats = await stat(filePath);
      const sha512 = await this.calculateSHA512(filePath);
      
      return {
        downloadUrl: `/api/downloads/latest/${this.getPlatformKey(platform, arch)}`,
        fileSize: stats.size,
        sha512,
      };
    } catch (error) {
      this.logger.error(`Error getting platform update info: ${error.message}`);
      return null;
    }
  }

  /**
   * Get release metadata (changelog, release notes, etc.)
   */
  async getReleaseMetadata(version: string): Promise<{
    releaseDate: string;
    changelog?: string;
    releaseNotes?: string;
    critical?: boolean;
    minimumVersion?: string;
  }> {
    try {
      const metadataPath = path.join(this.releasesPath, `${version}-metadata.json`);
      
      if (fs.existsSync(metadataPath)) {
        const metadata = JSON.parse(await readFile(metadataPath, 'utf8'));
        return metadata;
      }
      
      // Default metadata if file doesn't exist
      return {
        releaseDate: new Date().toISOString(),
        changelog: `Version ${version} - Bug fixes and improvements`,
        releaseNotes: `This version includes various bug fixes and performance improvements.`,
        critical: false,
      };
    } catch (error) {
      this.logger.error(`Error loading release metadata: ${error.message}`);
      return {
        releaseDate: new Date().toISOString(),
        changelog: `Version ${version} - Bug fixes and improvements`,
      };
    }
  }

  /**
   * Get all version information
   */
  async getVersionHistory(): Promise<VersionInfo[]> {
    try {
      const files = fs.readdirSync(this.releasesPath);
      const versions = new Map<string, VersionInfo>();
      
      for (const file of files) {
        const version = this.extractVersionFromFileName(file);
        if (version === '1.0.0') continue; // Skip default version
        
        if (!versions.has(version)) {
          const metadata = await this.getReleaseMetadata(version);
          versions.set(version, {
            version,
            releaseDate: metadata.releaseDate,
            changelog: metadata.changelog,
            releaseNotes: metadata.releaseNotes,
            platforms: [],
          });
        }
        
        const versionInfo = versions.get(version)!;
        const platform = this.getPlatformFromFileName(file);
        if (platform) {
          const filePath = path.join(this.releasesPath, file);
          const stats = await stat(filePath);
          const sha512 = await this.calculateSHA512(filePath);
          
          versionInfo.platforms.push({
            platform,
            version,
            url: `/api/downloads/file/${file}`,
            sha512,
            size: stats.size,
            releaseDate: versionInfo.releaseDate,
            changelog: versionInfo.changelog,
            releaseNotes: versionInfo.releaseNotes,
          });
        }
      }
      
      return Array.from(versions.values())
        .sort((a, b) => this.compareVersions(b.version, a.version));
    } catch (error) {
      this.logger.error(`Error getting version history: ${error.message}`);
      return [];
    }
  }

  /**
   * Generate or update release metadata
   */
  async createReleaseMetadata(
    version: string,
    changelog: string,
    releaseNotes?: string,
    critical?: boolean,
    minimumVersion?: string
  ): Promise<void> {
    try {
      const metadata = {
        version,
        releaseDate: new Date().toISOString(),
        changelog,
        releaseNotes,
        critical: critical || false,
        minimumVersion,
      };
      
      const metadataPath = path.join(this.releasesPath, `${version}-metadata.json`);
      fs.writeFileSync(metadataPath, JSON.stringify(metadata, null, 2));
      
      this.logger.log(`Release metadata created for version ${version}`);
    } catch (error) {
      this.logger.error(`Error creating release metadata: ${error.message}`);
    }
  }

  /**
   * Get platform-specific file name
   */
  private getPlatformFileName(platform: string, arch?: string, version?: string): string {
    const fileVersion = version || this.currentVersion;
    
    switch (platform.toLowerCase()) {
      case 'darwin':
      case 'mac':
        return arch === 'arm64' 
          ? `meeting-copilot-${fileVersion}-mac-arm64.dmg`
          : `meeting-copilot-${fileVersion}-mac.dmg`;
      
      case 'win32':
      case 'windows':
        return `meeting-copilot-${fileVersion}-windows.msi`;
      
      case 'linux':
        return `meeting-copilot-${fileVersion}-linux.AppImage`;
      
      default:
        return `meeting-copilot-${fileVersion}-${platform}.zip`;
    }
  }

  /**
   * Find a file matching the platform and architecture
   */
  private async findPlatformFile(platform: string, arch?: string): Promise<{ fileName: string; filePath: string } | null> {
    try {
      const files = fs.readdirSync(this.releasesPath);
      
      // Determine platform pattern
      let platformPattern: RegExp;
      if (platform.toLowerCase() === 'darwin' || platform.toLowerCase() === 'mac') {
        if (arch === 'arm64') {
          platformPattern = /meeting-copilot-.*-mac-arm64\.dmg$/;
        } else {
          platformPattern = /meeting-copilot-.*-mac(?!-arm64)\.dmg$/;
        }
      } else if (platform.toLowerCase() === 'win32' || platform.toLowerCase() === 'windows') {
        platformPattern = /meeting-copilot-.*-windows\.(msi|exe)$/;
      } else if (platform.toLowerCase() === 'linux') {
        platformPattern = /meeting-copilot-.*-linux\.AppImage$/;
      } else {
        return null;
      }
      
      // Find matching files
      const matchingFiles = files.filter(file => platformPattern.test(file));
      
      if (matchingFiles.length === 0) {
        return null;
      }
      
      // Sort by version and get the latest
      const sortedFiles = matchingFiles
        .map(file => ({
          fileName: file,
          filePath: path.join(this.releasesPath, file),
          version: this.extractVersionFromFileName(file),
        }))
        .sort((a, b) => this.compareVersions(b.version, a.version));
      
      const latestFile = sortedFiles[0];
      return {
        fileName: latestFile.fileName,
        filePath: latestFile.filePath,
      };
    } catch (error) {
      this.logger.error(`Error finding platform file: ${error.message}`);
      return null;
    }
  }

  /**
   * Get platform key for URL routing
   */
  private getPlatformKey(platform: string, arch?: string): string {
    switch (platform.toLowerCase()) {
      case 'darwin':
      case 'mac':
        return arch === 'arm64' ? 'mac-arm64.dmg' : 'mac-intel.dmg';
      
      case 'win32':
      case 'windows':
        return 'windows.msi';
      
      case 'linux':
        return 'linux.AppImage';
      
      default:
        return `${platform}.zip`;
    }
  }

  /**
   * Extract platform from file name
   */
  public inferPlatformFromFileName(fileName: string): string | null {
    return this.getPlatformFromFileName(fileName);
  }

  private getPlatformFromFileName(fileName: string): string | null {
    if (fileName.includes('-mac') || fileName.includes('-darwin')) {
      if (fileName.includes('-mac-arm64') || fileName.includes('-arm64')) {
        return 'mac-arm64';
      }
      if (fileName.includes('-mac-intel') || fileName.includes('-intel')) {
        return 'mac-intel';
      }
      if (fileName.match(/meeting-copilot-.*-mac\.dmg$/)) {
        return 'mac-intel';
      }
      return 'mac-intel';
    }
    
    if (fileName.includes('-windows') || fileName.includes('-win32')) {
      return 'windows';
    }
    
    if (fileName.includes('-linux')) {
      return 'linux';
    }
    
    return null;
  }

  /**
   * Calculate SHA512 hash of a file
   */
  private async calculateSHA512(filePath: string): Promise<string> {
    try {
      const fileBuffer = await readFile(filePath);
      return crypto.createHash('sha512').update(fileBuffer).digest('base64');
    } catch (error) {
      this.logger.error(`Error calculating SHA512 for ${filePath}: ${error.message}`);
      return '';
    }
  }

  /**
   * Compare two version strings
   */
  private compareVersions(a: string, b: string): number {
    const aParts = a.split('.').map(Number);
    const bParts = b.split('.').map(Number);
    
    for (let i = 0; i < Math.max(aParts.length, bParts.length); i++) {
      const aPart = aParts[i] || 0;
      const bPart = bParts[i] || 0;
      
      if (aPart > bPart) return 1;
      if (aPart < bPart) return -1;
    }
    
    return 0;
  }

  /**
   * Get information about available releases
   */
  async getAvailableReleases(): Promise<{
    version: string;
    releases: ReleaseInfo[];
  }> {
    try {
      const releases: ReleaseInfo[] = [];
      const files = fs.readdirSync(this.releasesPath);
      const trackedFileNames = new Set<string>();
      
      for (const file of files) {
        if (
          file.endsWith('.dmg') ||
          file.endsWith('.exe') ||
          file.endsWith('.msi') ||
          file.endsWith('.AppImage') ||
          file.endsWith('.zip')
        ) {
          const filePath = path.join(this.releasesPath, file);
          const stats = await stat(filePath);
          const version = this.extractVersionFromFileName(file);
          const platform = this.getPlatformFromFileName(file) || 'unknown';
          const sha512 = await this.calculateSHA512(filePath);
          trackedFileNames.add(file);
          
          releases.push({
            fileName: file,
            filePath,
            fileSize: stats.size,
            mimeType: this.getMimeType(file),
            platform,
            version,
            sha512,
            downloadCount: 0,
          });
        }
      }

      const downloadCounts = await this.getDownloadCounts(
        Array.from(trackedFileNames),
      );

      const releasesWithCounts = releases.map((release) => {
        const key = `${release.platform}-${release.fileName}`;
        return {
          ...release,
          downloadCount: downloadCounts.get(key) || 0,
        };
      });

      return {
        version: await this.getLatestVersion(),
        releases: releasesWithCounts,
      };
    } catch (error) {
      this.logger.error(`Error getting available releases: ${error.message}`);
      return {
        version: this.currentVersion,
        releases: [],
      };
    }
  }

  /**
   * Get MIME type for file extension
   */
  private getMimeType(fileName: string): string {
    if (fileName.endsWith('.dmg')) return 'application/x-apple-diskimage';
    if (fileName.endsWith('.exe')) return 'application/x-msdownload';
    if (fileName.endsWith('.msi')) return 'application/x-msi';
    if (fileName.endsWith('.AppImage')) return 'application/x-executable';
    if (fileName.endsWith('.zip')) return 'application/zip';
    return 'application/octet-stream';
  }

  private async getDownloadCounts(
    fileNames: string[],
  ): Promise<Map<string, number>> {
    if (!fileNames.length) {
      return new Map();
    }

    const results = await this.downloadEventModel.aggregate<
      { _id: { platform: string; fileName: string }; count: number }
    >([
      {
        $match: {
          eventType: 'served',
          fileName: { $in: fileNames },
        },
      },
      {
        $group: {
          _id: { platform: '$platform', fileName: '$fileName' },
          count: { $sum: 1 },
        },
      },
    ]);

    const map = new Map<string, number>();
    for (const entry of results) {
      if (entry?._id?.platform && entry?._id?.fileName) {
        map.set(
          `${entry._id.platform}-${entry._id.fileName}`,
          entry.count || 0,
        );
      }
    }

    return map;
  }

  /**
   * Enhanced track download with persistence
   */
  async trackDownload(
    platform: string,
    fileName?: string,
    metadata?: DownloadMetadata,
  ): Promise<void> {
    try {
      const normalizedPlatform = this.normalizePlatform(platform);
      const resolvedFileName = this.sanitizeFileName(
        fileName || metadata?.url?.split('/').pop(),
      );
      const normalizedSource = this.normalizeSource(metadata?.source);

      await this.downloadEventModel.create({
        platform: normalizedPlatform,
        fileName: resolvedFileName,
        source: normalizedSource,
        eventType: metadata?.eventType ?? 'served',
        version: metadata?.version,
        arch: metadata?.arch,
        url: metadata?.url,
        ip: metadata?.ip,
        userId: this.parseObjectId(metadata?.userId),
        metadata: metadata?.metadata,
      });

      this.logger.log(
        `Download tracked: ${normalizedPlatform} - ${resolvedFileName} (${metadata?.eventType ?? 'served'})`,
      );
    } catch (error) {
      this.logger.error(`Error tracking download: ${error.message}`);
    }
  }

  /**
   * Get the latest release for a specific platform
   */
  async getLatestRelease(platform: string): Promise<ReleaseInfo | null> {
    try {
      const { releases } = await this.getAvailableReleases();
      
      // Filter by platform and get the latest version
      let platformReleases = releases
        .filter(r => r.platform === platform)
        .sort((a, b) => this.compareVersions(b.version, a.version));
      
      if (platformReleases.length === 0 && (platform === 'mac-intel' || platform === 'mac-arm64')) {
        const fallbackPlatform = platform === 'mac-intel' ? 'mac-arm64' : 'mac-intel';
        this.logger.warn(`No ${platform} release found, trying fallback: ${fallbackPlatform}`);
        
        platformReleases = releases
          .filter(r => r.platform === fallbackPlatform)
          .sort((a, b) => this.compareVersions(b.version, a.version));
        
        if (platformReleases.length > 0) {
          this.logger.log(`Using ${fallbackPlatform} release as fallback for ${platform}`);
        }
      }
      
      return platformReleases[0] || null;
    } catch (error) {
      this.logger.error(`Error getting latest release for ${platform}: ${error.message}`);
      return null;
    }
  }

  /**
   * Get download statistics
   */
  async getDownloadStats(): Promise<DownloadStats> {
    try {
      const [totalDownloads, platformAgg, sourceAgg, popularAgg] =
        await Promise.all([
          this.downloadEventModel.countDocuments({ eventType: 'served' }),
          this.downloadEventModel.aggregate<{ _id: string; count: number }>([
            { $match: { eventType: 'served' } },
            { $group: { _id: '$platform', count: { $sum: 1 } } },
          ]),
          this.downloadEventModel.aggregate<{ _id: string; count: number }>([
            { $match: { eventType: 'served' } },
            { $group: { _id: '$source', count: { $sum: 1 } } },
          ]),
          this.downloadEventModel.aggregate<{
            _id: { platform: string; fileName: string };
            downloads: number;
          }>([
            { $match: { eventType: 'served' } },
            {
              $group: {
                _id: { platform: '$platform', fileName: '$fileName' },
                downloads: { $sum: 1 },
              },
            },
            { $sort: { downloads: -1 } },
            { $limit: 10 },
          ]),
        ]);

      const downloadsByPlatform = platformAgg.reduce<Record<string, number>>(
        (acc, entry) => {
          if (entry?._id) {
            acc[entry._id] = entry.count;
      }
          return acc;
        },
        {},
      );

      const downloadsBySource = sourceAgg.reduce<Record<string, number>>(
        (acc, entry) => {
          if (entry?._id) {
            acc[entry._id] = entry.count;
          }
          return acc;
        },
        {},
      );

      const popularFiles = popularAgg
        .filter((entry) => entry?._id?.fileName && entry?._id?.platform)
        .map((entry) => ({
          platform: entry._id.platform,
          fileName: entry._id.fileName,
          downloads: entry.downloads,
        }));

        return {
        totalDownloads,
        downloadsByPlatform,
        downloadsBySource,
        popularFiles,
        };
    } catch (error) {
      this.logger.error(`Error getting download stats: ${error.message}`);
      return {
        totalDownloads: 0,
        downloadsByPlatform: {},
        popularFiles: [],
      };
    }
  }

  /**
   * Extract version from file name
   */
  private extractVersionFromFileName(fileName: string): string {
    const versionMatch = fileName.match(/(\d+\.\d+\.\d+)/);
    return versionMatch ? versionMatch[1] : '1.0.0';
  }

  /**
   * Compare version strings
   */
  private isNewerVersion(latest: string, current: string): boolean {
    return this.compareVersions(latest, current) > 0;
  }

  private normalizePlatform(platform?: string): string {
    if (!platform) return 'unknown';
    const value = platform.toLowerCase();
    if (value.includes('mac') && value.includes('arm')) {
      return 'mac-arm64';
    }
    if (value.includes('mac')) {
      return 'mac-intel';
    }
    if (value.includes('win')) {
      return 'windows';
    }
    if (value.includes('linux')) {
      return 'linux';
    }
    return value.replace(/[^a-z0-9._-]/g, '');
  }

  private normalizeSource(source?: string): string {
    if (!source) return 'unknown';
    return source.toLowerCase().trim();
  }

  private sanitizeFileName(fileName?: string): string {
    if (!fileName) return 'unknown';
    return fileName.trim();
  }

  private parseObjectId(value?: string): Types.ObjectId | undefined {
    if (!value || !Types.ObjectId.isValid(value)) {
      return undefined;
    }
    return new Types.ObjectId(value);
  }
} 