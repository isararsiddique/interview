import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { SubscriptionService, UsageTrackingDto } from './subscription.service';
import { 
  UsageRecord, 
  UsageRecordDocument, 
  UsageType, 
  UsageModel 
} from '../../database/schemas/usage.schema';
import { 
  Subscription, 
  SubscriptionDocument 
} from '../../database/schemas/subscription.schema';

export interface UsageStats {
  totalUsage: number;
  dailyUsage: number;
  weeklyUsage: number;
  monthlyUsage: number;
  remainingQuota: number | null;
  resetDate: Date | null;
}

export interface UsageLimit {
  canUse: boolean;
  remaining: number | null;
  resetDate: Date | null;
  reason?: string;
}

@Injectable()
export class UsageTrackingService {
  private readonly logger = new Logger(UsageTrackingService.name);

  constructor(
    @InjectModel(UsageRecord.name) private usageRecordModel: Model<UsageRecordDocument>,
    @InjectModel(Subscription.name) private subscriptionModel: Model<SubscriptionDocument>,
    private subscriptionService: SubscriptionService,
  ) {}

  // ==================== USAGE TRACKING ====================

  async trackUsage(dto: UsageTrackingDto): Promise<UsageRecordDocument> {
    this.logger.debug(`Tracking usage for user ${dto.userId}: ${dto.type}`);
    return this.subscriptionService.trackUsage(dto);
  }

  async checkUsageLimit(
    userId: string, 
    type: UsageType, 
    quantity = 1, 
    characters = 0
  ): Promise<UsageLimit> {
    const subscription = await this.subscriptionModel.findOne({ userId });
    
    if (!subscription) {
      return {
        canUse: false,
        remaining: null,
        resetDate: null,
        reason: 'No subscription found',
      };
    }

    if (!(subscription as any).isActive()) {
      return {
        canUse: false,
        remaining: null,
        resetDate: null,
        reason: 'Subscription is not active',
      };
    }

    const resetDate = subscription.currentPeriodEnd || null;

    switch (type) {
      case UsageType.AI_RESPONSE:
        if (subscription.hasUnlimitedResponses) {
          return {
            canUse: true,
            remaining: null,
            resetDate,
          };
        }
        
        const remainingResponses = (subscription as any).getRemainingResponses();
        return {
          canUse: remainingResponses !== null && remainingResponses >= quantity,
          remaining: remainingResponses,
          resetDate,
          reason: remainingResponses !== null && remainingResponses < quantity 
            ? 'AI response limit exceeded' 
            : undefined,
        };

      case UsageType.CONVERSATION:
        if (!subscription.conversationsLimit) {
          return {
            canUse: true,
            remaining: null,
            resetDate,
          };
        }
        
        const remainingConversations = Math.max(
          0, 
          subscription.conversationsLimit - subscription.conversationsUsed
        );
        return {
          canUse: remainingConversations >= quantity,
          remaining: remainingConversations,
          resetDate,
          reason: remainingConversations < quantity 
            ? 'Conversation limit exceeded' 
            : undefined,
        };

      default:
        if (characters > 0) {
          const remainingCharacters = (subscription as any).getRemainingCharacters();
          return {
            canUse: remainingCharacters !== null ? remainingCharacters >= characters : true,
            remaining: remainingCharacters,
            resetDate,
            reason: remainingCharacters !== null && remainingCharacters < characters 
              ? 'Character limit exceeded' 
              : undefined,
          };
        }
        
        return {
          canUse: true,
          remaining: null,
          resetDate,
        };
    }
  }

  // ==================== USAGE STATISTICS ====================

  async getUserUsageStats(userId: string, type?: UsageType): Promise<UsageStats> {
    const subscription = await this.subscriptionModel.findOne({ userId });
    if (!subscription) {
      throw new NotFoundException('Subscription not found');
    }

    const now = new Date();
    const dayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const weekStart = new Date(dayStart.getTime() - 7 * 24 * 60 * 60 * 1000);
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

    const [totalUsage, dailyUsage, weeklyUsage, monthlyUsage] = await Promise.all([
      this.getUsageCount(userId, type),
      this.getUsageCount(userId, type, dayStart),
      this.getUsageCount(userId, type, weekStart),
      this.getUsageCount(userId, type, monthStart),
    ]);

    let remainingQuota: number | null = null;
    if (type === UsageType.AI_RESPONSE && !subscription.hasUnlimitedResponses) {
      remainingQuota = (subscription as any).getRemainingResponses();
    } else if (type === UsageType.CONVERSATION && subscription.conversationsLimit) {
      remainingQuota = Math.max(0, subscription.conversationsLimit - subscription.conversationsUsed);
    }

    return {
      totalUsage,
      dailyUsage,
      weeklyUsage,
      monthlyUsage,
      remainingQuota,
      resetDate: subscription.currentPeriodEnd || null,
    };
  }

  async getUsageByModel(userId: string, startDate?: Date, endDate?: Date) {
    const start = startDate || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const end = endDate || new Date();

    return this.usageRecordModel.aggregate([
      {
        $match: {
          userId: userId,
          timestamp: { $gte: start, $lte: end },
        },
      },
      {
        $group: {
          _id: {
            model: '$model',
            type: '$type',
          },
          totalUsage: { $sum: '$quantity' },
          totalTokens: { $sum: '$totalTokens' },
          totalCharacters: { $sum: '$characters' },
          totalCost: { $sum: '$cost' },
          totalDuration: { $sum: '$duration' },
          count: { $sum: 1 },
        },
      },
      {
        $sort: { totalUsage: -1 },
      },
    ]);
  }

  async getUsageTrends(userId: string, days = 30) {
    const endDate = new Date();
    const startDate = new Date(endDate.getTime() - days * 24 * 60 * 60 * 1000);

    return this.usageRecordModel.aggregate([
      {
        $match: {
          userId: userId,
          timestamp: { $gte: startDate, $lte: endDate },
        },
      },
      {
        $group: {
          _id: {
            date: {
              $dateToString: {
                format: '%Y-%m-%d',
                date: '$timestamp',
              },
            },
            type: '$type',
          },
          usage: { $sum: '$quantity' },
          tokens: { $sum: '$totalTokens' },
          characters: { $sum: '$characters' },
          cost: { $sum: '$cost' },
        },
      },
      {
        $sort: { '_id.date': 1 },
      },
    ]);
  }

  // ==================== ADMIN ANALYTICS ====================

  async getGlobalUsageStats(startDate: Date, endDate: Date) {
    return this.usageRecordModel.aggregate([
      {
        $match: {
          timestamp: { $gte: startDate, $lte: endDate },
        },
      },
      {
        $group: {
          _id: {
            type: '$type',
            model: '$model',
            isPremium: '$isPremium',
          },
          totalUsage: { $sum: '$quantity' },
          totalTokens: { $sum: '$totalTokens' },
          totalCharacters: { $sum: '$characters' },
          totalCost: { $sum: '$cost' },
          uniqueUsers: { $addToSet: '$userId' },
          count: { $sum: 1 },
        },
      },
      {
        $addFields: {
          uniqueUserCount: { $size: '$uniqueUsers' },
        },
      },
      {
        $sort: { totalUsage: -1 },
      },
    ]);
  }

  async getTopUsers(limit = 10, startDate?: Date, endDate?: Date) {
    const match: any = {};
    if (startDate && endDate) {
      match.timestamp = { $gte: startDate, $lte: endDate };
    }

    return this.usageRecordModel.aggregate([
      { $match: match },
      {
        $group: {
          _id: '$userId',
          totalUsage: { $sum: '$quantity' },
          totalTokens: { $sum: '$totalTokens' },
          totalCharacters: { $sum: '$characters' },
          totalCost: { $sum: '$cost' },
          lastUsed: { $max: '$timestamp' },
          usageTypes: { $addToSet: '$type' },
        },
      },
      { $sort: { totalUsage: -1 } },
      { $limit: limit },
      {
        $lookup: {
          from: 'subscriptions',
          localField: '_id',
          foreignField: 'userId',
          as: 'subscription',
        },
      },
      {
        $unwind: {
          path: '$subscription',
          preserveNullAndEmptyArrays: true,
        },
      },
    ]);
  }

  // ==================== HELPER METHODS ====================

  private async getUsageCount(
    userId: string, 
    type?: UsageType, 
    startDate?: Date
  ): Promise<number> {
    const match: any = { userId };
    
    if (type) {
      match.type = type;
    }
    
    if (startDate) {
      match.timestamp = { $gte: startDate };
    }

    const result = await this.usageRecordModel.aggregate([
      { $match: match },
      { $group: { _id: null, total: { $sum: '$quantity' } } },
    ]);

    return result.length > 0 ? result[0].total : 0;
  }

  // ==================== BULK OPERATIONS ====================

  async resetUsageCounters(userId: string): Promise<void> {
    const subscription = await this.subscriptionModel.findOne({ userId });
    if (!subscription) {
      throw new NotFoundException('Subscription not found');
    }

    await this.subscriptionModel.updateOne(
      { _id: subscription._id },
      {
        $set: {
          aiResponsesUsed: 0,
          charactersUsed: 0,
          conversationsUsed: 0,
          lastUsageReset: new Date(),
        },
      }
    );

    this.logger.log(`Reset usage counters for user ${userId}`);
  }

  async bulkResetUsageCounters(): Promise<number> {
    const now = new Date();
    
    // Reset usage for subscriptions where current period has ended
    const result = await this.subscriptionModel.updateMany(
      {
        currentPeriodEnd: { $lte: now },
        lastUsageReset: { $lt: now },
      },
      {
        $set: {
          aiResponsesUsed: 0,
          charactersUsed: 0,
          conversationsUsed: 0,
          lastUsageReset: now,
        },
      }
    );

    this.logger.log(`Bulk reset usage counters for ${result.modifiedCount} subscriptions`);
    return result.modifiedCount;
  }
} 