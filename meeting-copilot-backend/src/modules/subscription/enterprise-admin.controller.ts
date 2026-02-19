import {
  Controller,
  Get,
  UseGuards,
  Logger,
  ForbiddenException,
  Query,
  Req,
} from '@nestjs/common';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { GetUser } from '../../common/decorators/get-user.decorator';
import { User } from '../../database/schemas/user.schema';
import { SubscriptionService } from './subscription.service';
import { ConfigService } from '@nestjs/config';

@Controller('admin/enterprise')
@UseGuards(JwtAuthGuard)
export class EnterpriseAdminController {
  private readonly logger = new Logger(EnterpriseAdminController.name);

  constructor(
    private subscriptionService: SubscriptionService,
    private configService: ConfigService,
  ) {}

  private checkAdminAccess(user: User) {
    const adminEmails = this.configService.get<string[]>('app.admin.emails') || [];
    if (!adminEmails.includes(user.email)) {
      throw new ForbiddenException('Admin access required');
    }
  }

  @Get('analytics')
  async getEnterpriseAnalytics(
    @GetUser() user: User,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    this.checkAdminAccess(user);

    const start = startDate ? new Date(startDate) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const end = endDate ? new Date(endDate) : new Date();

    const analytics = await this.subscriptionService.getSubscriptionAnalytics(start, end);

    return {
      success: true,
      data: analytics,
    };
  }
}
