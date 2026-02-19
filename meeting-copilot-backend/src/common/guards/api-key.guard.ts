import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class ApiKeyGuard implements CanActivate {
  constructor(private readonly configService: ConfigService) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const configuredKey = this.configService.get<string>('license.apiKey');

    if (!configuredKey) {
      console.warn(
        '⚠️  LICENSE_API_KEY not configured. Blocking license endpoint request.',
      );
      throw new UnauthorizedException('License API is not configured.');
    }

    const authHeader: string | undefined = request.headers['authorization'];
    const apiKeyHeader: string | undefined = request.headers['x-api-key'];

    if (
      (authHeader && authHeader === `Bearer ${configuredKey}`) ||
      (apiKeyHeader && apiKeyHeader === configuredKey)
    ) {
      return true;
    }

    throw new UnauthorizedException('Invalid or missing API key.');
  }
}


