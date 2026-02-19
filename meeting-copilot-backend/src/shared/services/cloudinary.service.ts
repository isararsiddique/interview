import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { v2 as cloudinary } from 'cloudinary';

@Injectable()
export class CloudinaryService {
  private readonly logger = new Logger(CloudinaryService.name);

  constructor(private configService: ConfigService) {
    this.initializeCloudinary();
  }

  private initializeCloudinary(): void {
    const config = this.configService.get('cloudinary');
    
    if (!config?.cloudName || !config?.apiKey || !config?.apiSecret) {
      this.logger.warn('Cloudinary configuration missing. Screenshot uploads will be disabled.');
      return;
    }

    cloudinary.config({
      cloud_name: config.cloudName,
      api_key: config.apiKey,
      api_secret: config.apiSecret,
      secure: config.secure,
    });

    this.logger.log('Cloudinary initialized successfully');
  }

  async uploadScreenshot(buffer: Buffer, filename?: string): Promise<string> {
    try {
      const config = this.configService.get('cloudinary');
      
      if (!config?.cloudName) {
        throw new Error('Cloudinary not configured');
      }

      const uploadResult = await new Promise((resolve, reject) => {
        cloudinary.uploader.upload_stream(
          {
            resource_type: 'image',
            folder: config.folder,
            public_id: filename || `screenshot_${Date.now()}`,
            transformation: [
              { quality: 'auto' },
              { fetch_format: 'auto' },
              { width: 1920, height: 1080, crop: 'limit' }, // Limit max size
            ],
            overwrite: true,
          },
          (error, result) => {
            if (error) {
              this.logger.error('Cloudinary upload error:', error);
              reject(error);
            } else {
              resolve(result);
            }
          }
        ).end(buffer);
      });

      const result = uploadResult as any;
      this.logger.log(`Screenshot uploaded successfully: ${result.public_id}`);
      
      return result.secure_url;
    } catch (error) {
      this.logger.error(`Failed to upload screenshot: ${error.message}`);
      throw error;
    }
  }

  async deleteScreenshot(publicId: string): Promise<boolean> {
    try {
      const result = await cloudinary.uploader.destroy(publicId);
      this.logger.log(`Screenshot deleted: ${publicId}`);
      return result.result === 'ok';
    } catch (error) {
      this.logger.error(`Failed to delete screenshot: ${error.message}`);
      return false;
    }
  }

  isConfigured(): boolean {
    const config = this.configService.get('cloudinary');
    return !!(config?.cloudName && config?.apiKey && config?.apiSecret);
  }
} 