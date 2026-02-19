import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ConfigModule } from '@nestjs/config';
import { SubscriptionService } from './subscription.service';
import { SubscriptionController } from './subscription.controller';
import { BillingController } from './billing.controller';
import { WebhookController } from './webhook.controller';
import { EnterpriseAdminController } from './enterprise-admin.controller';
import { UsageTrackingService } from './usage-tracking.service';
import { UsageGuard } from '../../common/guards/usage.guard';
import { Subscription, SubscriptionSchema } from '../../database/schemas/subscription.schema';
import { UsageRecord, UsageRecordSchema } from '../../database/schemas/usage.schema';
import { User, UserSchema } from '../../database/schemas/user.schema';

@Module({
  imports: [
    ConfigModule,
    MongooseModule.forFeature([
      { name: Subscription.name, schema: SubscriptionSchema },
      { name: UsageRecord.name, schema: UsageRecordSchema },
      { name: User.name, schema: UserSchema },
    ]),
  ],
  controllers: [
    SubscriptionController,
    BillingController,
    WebhookController,
    EnterpriseAdminController,
  ],
  providers: [
    SubscriptionService,
    UsageTrackingService,
    UsageGuard,
  ],
  exports: [
    SubscriptionService,
    UsageTrackingService,
    UsageGuard,
  ],
})
export class SubscriptionModule {}
