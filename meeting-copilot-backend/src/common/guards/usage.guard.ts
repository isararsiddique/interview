import { 
  Injectable, 
  CanActivate, 
  ExecutionContext, 
  ForbiddenException,
  Logger,
  BadRequestException 
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { UsageType } from '../../database/schemas/usage.schema';
import { SubscriptionService } from '../../modules/subscription/subscription.service';

export const USAGE_CHECK = 'usage_check';

export interface UsageCheckOptions {
  type: UsageType;
  quantity?: number;
  characters?: number;
  required?: boolean;
}

export const UsageCheck = (options: UsageCheckOptions) => {
  return (target: any, propertyKey: string, descriptor: PropertyDescriptor) => {
    Reflect.defineMetadata(USAGE_CHECK, options, descriptor.value);
    return descriptor;
  };
};

@Injectable()
export class UsageGuard implements CanActivate {
  private readonly logger = new Logger(UsageGuard.name);

  constructor(
    private reflector: Reflector,
    private subscriptionService: SubscriptionService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const usageCheck = this.reflector.getAllAndOverride<UsageCheckOptions>(
      USAGE_CHECK,
      [context.getHandler(), context.getClass()],
    );

    if (!usageCheck) {
      // No usage check required
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user || !user.id) {
      throw new BadRequestException('User not authenticated');
    }

    const { type, quantity = 1, characters = 0, required = true } = usageCheck;

    try {
      const canUse = await this.subscriptionService.checkUsageLimit(
        user.id,
        type,
        quantity,
        characters,
      );

      if (!canUse && required) {
        this.logger.warn(
          `Usage limit exceeded for user ${user.id}: ${type} (quantity: ${quantity}, characters: ${characters})`
        );
        
        throw new ForbiddenException({
          message: 'Usage limit exceeded',
          type,
          quantity,
          characters,
          upgradeRequired: true,
        });
      }

      // Store usage check result in request for later use
      request.usageCheck = {
        type,
        quantity,
        characters,
        canUse,
      };

      return true;
    } catch (error) {
      if (error instanceof ForbiddenException) {
        throw error;
      }

      this.logger.error(
        `Error checking usage limit for user ${user.id}:`,
        error
      );

      if (required) {
        throw new ForbiddenException('Unable to verify usage limits');
      }

      return true;
    }
  }
} 