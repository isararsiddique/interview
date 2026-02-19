import {
  Controller,
  Get,
  Post,
  Param,
  Query,
  Body,
  Res,
  Req,
  HttpException,
  HttpStatus,
  UseGuards,
  Header,
  NotFoundException,
} from '@nestjs/common';
import { Response, Request } from 'express';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiQuery, ApiBody } from '@nestjs/swagger';
import { DownloadsService, UpdateCheckResponse } from './downloads.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import * as path from 'path';
import * as fs from 'fs';

// DTOs for API documentation
class CreateReleaseMetadataDto {
  version: string;
  changelog: string;
  releaseNotes?: string;
  critical?: boolean;
  minimumVersion?: string;
}

class TrackDownloadDto {
  platform?: string;
  fileName?: string;
  source?: string;
  version?: string;
  arch?: string;
  url?: string;
}

@ApiTags('Downloads')
@Controller('downloads')
export class DownloadsController {
  constructor(private readonly downloadsService: DownloadsService) {}

  @Get('releases')
  @Header('Access-Control-Allow-Origin', '*')
  @Header('Access-Control-Allow-Methods', 'GET')
  @Header('Access-Control-Allow-Headers', 'Content-Type')
  @ApiOperation({
    summary: 'Get available releases',
    description: 'Returns information about available desktop app releases',
  })
  @ApiResponse({
    status: 200,
    description: 'Available releases retrieved successfully',
  })
  async getAvailableReleases() {
    return this.downloadsService.getAvailableReleases();
  }

  @Get('check-updates')
  @Header('Access-Control-Allow-Origin', '*')
  @Header('Access-Control-Allow-Methods', 'GET')
  @Header('Access-Control-Allow-Headers', 'Content-Type')
  @ApiOperation({
    summary: 'Check for updates (Enhanced)',
    description: 'Check if there are newer versions available with platform-specific support',
  })
  @ApiQuery({
    name: 'version',
    description: 'Current app version',
    example: '1.0.0',
    required: true,
  })
  @ApiQuery({
    name: 'platform',
    description: 'Target platform',
    enum: ['mac', 'windows', 'linux', 'darwin', 'win32'],
    required: false,
  })
  @ApiQuery({
    name: 'arch',
    description: 'Architecture',
    enum: ['arm64', 'x64', 'x86'],
    required: false,
  })
  @ApiResponse({
    status: 200,
    description: 'Update check completed',
    schema: {
      type: 'object',
      properties: {
        hasUpdate: { type: 'boolean' },
        currentVersion: { type: 'string' },
        latestVersion: { type: 'string' },
        releaseDate: { type: 'string' },
        changelog: { type: 'string' },
        releaseNotes: { type: 'string' },
        downloadUrl: { type: 'string' },
        fileSize: { type: 'number' },
        sha512: { type: 'string' },
        critical: { type: 'boolean' },
        minimumVersion: { type: 'string' },
      },
    },
  })
  async checkForUpdates(
    @Query('version') currentVersion: string,
    @Query('platform') platform?: string,
    @Query('arch') arch?: string,
  ): Promise<UpdateCheckResponse> {
    if (!currentVersion) {
      throw new HttpException(
        'Version parameter is required',
        HttpStatus.BAD_REQUEST,
      );
    }

    return this.downloadsService.checkForUpdates(currentVersion, platform, arch);
  }

  @Get('version/latest')
  @Header('Access-Control-Allow-Origin', '*')
  @ApiOperation({
    summary: 'Get latest version',
    description: 'Returns the latest available version number',
  })
  @ApiResponse({
    status: 200,
    description: 'Latest version retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        version: { type: 'string', example: '1.1.0' },
      },
    },
  })
  async getLatestVersion() {
    const latestVersion = await this.downloadsService.getLatestVersion();
    return { version: latestVersion };
  }

  @Get('version/history')
  @Header('Access-Control-Allow-Origin', '*')
  @ApiOperation({
    summary: 'Get version history',
    description: 'Returns detailed information about all available versions',
  })
  @ApiResponse({
    status: 200,
    description: 'Version history retrieved successfully',
  })
  async getVersionHistory() {
    return this.downloadsService.getVersionHistory();
  }

  @Get('version/:version/metadata')
  @Header('Access-Control-Allow-Origin', '*')
  @ApiOperation({
    summary: 'Get release metadata',
    description: 'Returns metadata for a specific version including changelog and release notes',
  })
  @ApiParam({
    name: 'version',
    description: 'Version number',
    example: '1.1.0',
  })
  @ApiResponse({
    status: 200,
    description: 'Release metadata retrieved successfully',
  })
  async getReleaseMetadata(@Param('version') version: string) {
    return this.downloadsService.getReleaseMetadata(version);
  }

  @Post('version/:version/metadata')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({
    summary: 'Create release metadata',
    description: 'Create or update metadata for a specific version (Admin only)',
  })
  @ApiParam({
    name: 'version',
    description: 'Version number',
    example: '1.1.0',
  })
  @ApiBody({
    type: CreateReleaseMetadataDto,
    description: 'Release metadata',
  })
  @ApiResponse({
    status: 201,
    description: 'Release metadata created successfully',
  })
  async createReleaseMetadata(
    @Param('version') version: string,
    @Body() metadata: CreateReleaseMetadataDto,
  ) {
    await this.downloadsService.createReleaseMetadata(
      version,
      metadata.changelog,
      metadata.releaseNotes,
      metadata.critical,
      metadata.minimumVersion,
    );
    
    return { 
      success: true, 
      message: `Metadata created for version ${version}` 
    };
  }

  @Post('track')
  @Header('Access-Control-Allow-Origin', '*')
  @ApiOperation({
    summary: 'Track a download event',
    description: 'Records a download trigger from the marketing site or dashboard',
  })
  async trackDownloadEvent(
    @Body() body: TrackDownloadDto,
    @Req() req: Request,
  ) {
    const {
      platform = 'unknown',
      fileName = body.url?.split('/').pop(),
      source = 'web',
      version,
      arch,
    } = body;

    const ip =
      (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() ||
      req.ip ||
      req.socket.remoteAddress ||
      undefined;

    await this.downloadsService.trackDownload(platform, fileName, {
      source,
      version,
      arch,
      url: body.url,
      ip,
      eventType: 'trigger',
    });

    return { success: true };
  }

  @Get('latest/:platform')
  @Header('Access-Control-Allow-Origin', '*')
  @Header('Access-Control-Allow-Methods', 'GET')
  @Header('Access-Control-Allow-Headers', 'Content-Type')
  @ApiOperation({
    summary: 'Download latest release for platform',
    description: 'Downloads the latest desktop app release for the specified platform',
  })
  @ApiParam({
    name: 'platform',
    enum: ['mac-arm64.zip', 'mac-intel.zip', 'mac-arm64.dmg', 'mac-intel.dmg', 'windows.msi', 'linux.AppImage'],
    description: 'Target platform for download',
  })
  @ApiResponse({
    status: 200,
    description: 'File download started',
  })
  @ApiResponse({
    status: 404,
    description: 'Platform not supported or file not found',
  })
  async downloadLatest(
    @Param('platform') platform: string,
    @Res() res: Response,
  ) {
    return this.downloadLatestByPlatform(platform, res);
  }

  /**
   * Helper method to download latest release by platform
   */
  private async downloadLatestByPlatform(platform: string, res: Response) {
    try {
      const platformLower = platform.toLowerCase();
      let normalizedPlatform = platformLower;
      if (platformLower.includes('mac-arm64')) {
        normalizedPlatform = 'mac-arm64';
      } else if (platformLower.includes('mac-intel')) {
        normalizedPlatform = 'mac-intel';
      } else if (platformLower.includes('mac') && platformLower.includes('.dmg')) {
        normalizedPlatform = 'mac-intel';
      } else if (platformLower.includes('windows')) {
        normalizedPlatform = 'windows';
      } else if (platformLower.includes('linux')) {
        normalizedPlatform = 'linux';
      }
      
      const fileInfo = await this.downloadsService.getLatestRelease(normalizedPlatform);
      
      if (!fileInfo) {
        throw new HttpException(
          `No release found for platform: ${platform} (normalized: ${normalizedPlatform})`,
          HttpStatus.NOT_FOUND,
        );
      }

      // Check if file exists
      if (!fs.existsSync(fileInfo.filePath)) {
        throw new HttpException(
          'Release file not found on server',
          HttpStatus.NOT_FOUND,
        );
      }

      // Set appropriate headers for download
      res.setHeader('Access-Control-Allow-Origin', '*');
      res.setHeader('Content-Type', fileInfo.mimeType);
      res.setHeader(
        'Content-Disposition',
        `attachment; filename="${fileInfo.fileName}"`,
      );
      res.setHeader('Content-Length', fileInfo.fileSize);

      // Stream the file
      const fileStream = fs.createReadStream(fileInfo.filePath);
      fileStream.pipe(res);

      // Track download (don't await to avoid delaying response)
      this.downloadsService
        .trackDownload(normalizedPlatform, fileInfo.fileName, {
          source: 'api-download-latest',
          version: fileInfo.version,
          url: `/downloads/${platform}`,
          eventType: 'served',
        })
        .catch((error) => console.error('Failed to track download:', error));

    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      throw new HttpException(
        'Error downloading file',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get('file/:filename')
  @Header('Access-Control-Allow-Origin', '*')
  @ApiOperation({
    summary: 'Download specific file',
    description: 'Download a specific release file by filename',
  })
  @ApiParam({
    name: 'filename',
    description: 'Name of the file to download',
    example: 'meeting-copilot-1.1.0-mac.dmg',
  })
  @ApiResponse({
    status: 200,
    description: 'File download started',
  })
  @ApiResponse({
    status: 404,
    description: 'File not found',
  })
  async downloadFile(
    @Param('filename') filename: string,
    @Res() res: Response,
  ) {
    return this.downloadFileHelper(filename, res);
  }

  @Get('stats')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({
    summary: 'Get download statistics',
    description: 'Returns download statistics for admin users',
  })
  @ApiResponse({
    status: 200,
    description: 'Download statistics retrieved successfully',
  })
  async getDownloadStats() {
    return this.downloadsService.getDownloadStats();
  }

  // Legacy endpoint - kept for backward compatibility
  @Get('check-updates/:version')
  @Header('Access-Control-Allow-Origin', '*')
  @Header('Access-Control-Allow-Methods', 'GET')
  @Header('Access-Control-Allow-Headers', 'Content-Type')
  @ApiOperation({
    summary: 'Check for updates (Legacy)',
    description: 'Legacy endpoint for checking updates - use /check-updates instead',
    deprecated: true,
  })
  @ApiParam({
    name: 'version',
    description: 'Current app version',
    example: '1.0.0',
  })
  @ApiResponse({
    status: 200,
    description: 'Update check completed',
  })
  async checkForUpdatesLegacy(@Param('version') currentVersion: string) {
    const result = await this.downloadsService.checkForUpdates(currentVersion);
    
    // Return legacy format
    return {
      hasUpdate: result.hasUpdate,
      latestVersion: result.latestVersion,
      downloadUrls: result.downloadUrl ? {
        mac: '/api/downloads/latest/mac-intel.dmg',
        'mac-dmg': '/api/downloads/latest/mac-intel.dmg',
        windows: '/api/downloads/latest/windows.msi',
      } : undefined,
    };
  }

  // Auto-updater manifest endpoints
  @Get('latest.yml')
  @Header('Access-Control-Allow-Origin', '*')
  @ApiOperation({
    summary: 'Get update manifest',
    description: 'Returns the update manifest file for electron-updater',
  })
  @ApiResponse({
    status: 200,
    description: 'Update manifest retrieved successfully',
    headers: {
      'Content-Type': {
        description: 'text/yaml',
      },
    },
  })
  async getUpdateManifest(@Res() res: Response) {
    try {
      const uploadsPath = path.join(process.cwd(), 'uploads', 'releases');
      const manifestPath = path.join(uploadsPath, 'latest.yml');
      
      // Check if manifest exists
      if (!fs.existsSync(manifestPath)) {
        // Generate manifest if it doesn't exist
        await this.generateUpdateManifest();
      }

      const manifest = fs.readFileSync(manifestPath, 'utf8');
      res.setHeader('Content-Type', 'text/yaml');
      res.setHeader('Access-Control-Allow-Origin', '*');
      res.send(manifest);
    } catch (error) {
      console.error('Error serving update manifest:', error);
      throw new NotFoundException('Update manifest not found');
    }
  }

  @Get('latest-mac.yml')
  @Header('Access-Control-Allow-Origin', '*')
  @ApiOperation({
    summary: 'Get macOS update manifest',
    description: 'Returns the macOS-specific update manifest file for electron-updater',
  })
  @ApiResponse({
    status: 200,
    description: 'macOS update manifest retrieved successfully',
  })
  async getMacUpdateManifest(@Res() res: Response) {
    try {
      const uploadsPath = path.join(process.cwd(), 'uploads', 'releases');
      const manifestPath = path.join(uploadsPath, 'latest-mac.yml');
      
      // Check if manifest exists
      if (!fs.existsSync(manifestPath)) {
        // Generate manifest if it doesn't exist
        await this.generateUpdateManifest();
      }

      const manifest = fs.readFileSync(manifestPath, 'utf8');
      res.setHeader('Content-Type', 'text/yaml');
      res.setHeader('Access-Control-Allow-Origin', '*');
      res.send(manifest);
    } catch (error) {
      console.error('Error serving Mac update manifest:', error);
      throw new NotFoundException('Mac update manifest not found');
    }
  }

  // Direct download endpoints for symlinked files
  @Get('latest-mac-arm64.zip')
  @Header('Access-Control-Allow-Origin', '*')
  @ApiOperation({
    summary: 'Download latest macOS ARM64 ZIP',
    description: 'Direct download link for latest macOS ARM64 ZIP file',
  })
  async downloadMacArm64Zip(@Res() res: Response) {
    return this.downloadLatestByPlatform('mac-arm64.dmg', res);
  }

  @Get('latest-mac-intel.zip')
  @Header('Access-Control-Allow-Origin', '*')
  @ApiOperation({
    summary: 'Download latest macOS Intel ZIP',
    description: 'Direct download link for latest macOS Intel ZIP file (redirects to DMG)',
  })
  async downloadMacIntelZip(@Res() res: Response) {
    return this.downloadLatestByPlatform('mac-intel.dmg', res);
  }

  @Get('latest-mac-arm64.dmg')
  @Header('Access-Control-Allow-Origin', '*')
  @ApiOperation({
    summary: 'Download latest macOS ARM64 DMG',
    description: 'Direct download link for latest macOS ARM64 DMG file',
  })
  async downloadMacArm64Dmg(@Res() res: Response) {
    return this.downloadLatestByPlatform('mac-arm64.dmg', res);
  }

  @Get('latest-mac-intel.dmg')
  @Header('Access-Control-Allow-Origin', '*')
  @ApiOperation({
    summary: 'Download latest macOS Intel DMG',
    description: 'Direct download link for latest macOS Intel DMG file',
  })
  async downloadMacIntelDmg(@Res() res: Response) {
    return this.downloadLatestByPlatform('mac-intel.dmg', res);
  }

  @Get('latest-windows.msi')
  @Header('Access-Control-Allow-Origin', '*')
  @ApiOperation({
    summary: 'Download latest Windows MSI',
    description: 'Direct download link for latest Windows MSI installer',
  })
  async downloadWindowsExe(@Res() res: Response) {
    return this.downloadLatestByPlatform('windows.msi', res);
  }

  @Get('latest-linux.AppImage')
  @Header('Access-Control-Allow-Origin', '*')
  @ApiOperation({
    summary: 'Download latest Linux AppImage',
    description: 'Direct download link for latest Linux AppImage file',
  })
  async downloadLinuxAppImage(@Res() res: Response) {
    return this.downloadLatestByPlatform('linux.AppImage', res);
  }

  // Helper method for file downloads
  private async downloadFileHelper(filename: string, res: Response) {
    try {
      const uploadsPath = path.join(process.cwd(), 'uploads', 'releases');
      const filePath = path.join(uploadsPath, filename);
      
      // Check if file exists (including symlinks)
      if (!fs.existsSync(filePath)) {
        throw new HttpException(
          `File not found: ${filename}`,
          HttpStatus.NOT_FOUND,
        );
      }

      // Get file stats
      const stats = fs.statSync(filePath);
      const realPath = fs.realpathSync(filePath); // Resolve symlinks
      const realStats = fs.statSync(realPath);
      
      // Determine content type
      let contentType = 'application/octet-stream';
      if (filename.endsWith('.zip')) contentType = 'application/zip';
      else if (filename.endsWith('.dmg')) contentType = 'application/x-apple-diskimage';
      else if (filename.endsWith('.exe')) contentType = 'application/x-msdownload';
      else if (filename.endsWith('.AppImage')) contentType = 'application/x-executable';

      // Set download headers
      res.setHeader('Access-Control-Allow-Origin', '*');
      res.setHeader('Content-Type', contentType);
      res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
      res.setHeader('Content-Length', realStats.size);

      // Stream the file
      const fileStream = fs.createReadStream(realPath);
      fileStream.pipe(res);

      // Track download
      const platform =
        this.downloadsService.inferPlatformFromFileName(filename) || 'custom';

      this.downloadsService
        .trackDownload(platform, path.basename(realPath), {
          source: 'api-download-file',
          url: `/downloads/file/${filename}`,
          eventType: 'served',
        })
        .catch((error) => console.error('Failed to track download:', error));

    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      console.error('Error downloading file:', error);
      throw new HttpException(
        'Error downloading file',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  // Enhanced manifest generation
  private async generateUpdateManifest(): Promise<void> {
    try {
      const uploadsPath = path.join(process.cwd(), 'uploads', 'releases');
      const latestVersion = await this.downloadsService.getLatestVersion();
      const releaseMetadata = await this.downloadsService.getReleaseMetadata(latestVersion);
      
      const files = fs.readdirSync(uploadsPath);
      const dmgFile = files.find(file => 
        file.includes(latestVersion) && file.endsWith('.dmg')
      );
      const zipFile = files.find(file => 
        file.includes(latestVersion) && file.endsWith('.zip') && file.includes('mac')
      );
      const exeFile = files.find(file => 
        file.includes(latestVersion) && file.endsWith('.exe')
      );
      
      if (!dmgFile && !zipFile && !exeFile) {
        console.log('No distributable files found for update manifest generation');
        return;
      }

      // Generate manifests for different platforms
      await this.generatePlatformManifest(uploadsPath, latestVersion, releaseMetadata, dmgFile || zipFile, 'latest-mac.yml');
      await this.generatePlatformManifest(uploadsPath, latestVersion, releaseMetadata, exeFile || dmgFile || zipFile, 'latest.yml');

      console.log('✅ Update manifests generated successfully');
    } catch (error) {
      console.error('❌ Error generating update manifests:', error);
    }
  }

  private async generatePlatformManifest(
    uploadsPath: string,
    version: string,
    metadata: any,
    releaseFile: string | undefined,
    manifestName: string
  ): Promise<void> {
    if (!releaseFile) return;

    const filePath = path.join(uploadsPath, releaseFile);
    if (!fs.existsSync(filePath)) return;

    const sha512 = await this.calculateSHA512(filePath);
    const fileSize = fs.statSync(filePath).size;

    const manifest = `version: ${version}
files:
  - url: ${releaseFile}
    sha512: ${sha512}
    size: ${fileSize}
path: ${releaseFile}
sha512: ${sha512}
releaseDate: ${metadata.releaseDate}
releaseNotes: |
  ${metadata.changelog || `Version ${version} - Bug fixes and improvements`}
  
  ${metadata.releaseNotes || 'This version includes various bug fixes and performance improvements.'}`;

    fs.writeFileSync(path.join(uploadsPath, manifestName), manifest);
  }

  private async calculateSHA512(filePath: string): Promise<string> {
    const crypto = require('crypto');
    const fileBuffer = fs.readFileSync(filePath);
    return crypto.createHash('sha512').update(fileBuffer).digest('base64');
  }
} 