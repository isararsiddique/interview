import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { ThrottlerModule } from '@nestjs/throttler';

// Configuration imports
import appConfig from './config/app.config';
import databaseConfig from './config/database.config';

// Schema imports
import { User, UserSchema } from './database/schemas/user.schema';
import { Session, SessionSchema } from './database/schemas/session.schema';
import {
  Conversation,
  ConversationSchema,
} from './database/schemas/conversation.schema';
import { Subscription, SubscriptionSchema } from './database/schemas/subscription.schema';
import { UsageRecord, UsageRecordSchema } from './database/schemas/usage.schema';
import { LicenseKey, LicenseKeySchema } from './database/schemas/license.schema';
import { UserModule } from './modules/user/user.module';
import { SessionModule } from './modules/session/session.module';
import { AuthModule } from './modules/auth/auth.module';
import { ConversationModule } from './modules/conversation/conversation.module';
import { SubscriptionModule } from './modules/subscription/subscription.module';
import { DownloadsModule } from './modules/downloads/downloads.module';
import { AppController } from './app.controller';
import { AppService } from './app.service';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [appConfig, databaseConfig],
      envFilePath: ['.env.local', '.env'],
    }),
    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        uri: configService.get<string>('database.uri'),
        ...configService.get('database.options'),
      }),
      inject: [ConfigService],
    }),
    MongooseModule.forFeature([
      { name: User.name, schema: UserSchema },
      { name: Session.name, schema: SessionSchema },
      { name: Conversation.name, schema: ConversationSchema },
      { name: Subscription.name, schema: SubscriptionSchema },
      { name: UsageRecord.name, schema: UsageRecordSchema },
      { name: LicenseKey.name, schema: LicenseKeySchema },
    ]),
    ThrottlerModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        throttlers: [
          {
            ttl: configService.get('app.rateLimit.ttl') || 60,
            limit: configService.get('app.rateLimit.limit') || 100,
          },
        ],
      }),
      inject: [ConfigService],
    }),
    AuthModule,
    UserModule,
    SessionModule,
    ConversationModule,
    SubscriptionModule,
    DownloadsModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
