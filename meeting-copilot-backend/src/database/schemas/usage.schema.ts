import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types, Model } from 'mongoose';

export type UsageRecordDocument = UsageRecord & Document;

export enum UsageType {
  AI_RESPONSE = 'ai_response',
  VOICE_TRANSCRIPTION = 'voice_transcription',
  SCREEN_ANALYSIS = 'screen_analysis',
  CONVERSATION = 'conversation',
  API_CALL = 'api_call',
  STORAGE = 'storage',
  WEBHOOK = 'webhook',
}

export enum UsageModel {
  GPT_4 = 'gpt-4',
  GPT_4_TURBO = 'gpt-4-turbo',
  GPT_3_5_TURBO = 'gpt-3.5-turbo',
  CLAUDE_3_OPUS = 'claude-3-opus',
  CLAUDE_3_SONNET = 'claude-3-sonnet',
  WHISPER = 'whisper',
  DALL_E_3 = 'dall-e-3',
  TTS = 'tts',
  FREE_MODEL = 'free_model',
}

@Schema({ timestamps: true })
export class UsageRecord {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true, index: true })
  userId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Subscription', required: true, index: true })
  subscriptionId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Session', index: true })
  sessionId?: Types.ObjectId;

  @Prop({ 
    type: String, 
    enum: UsageType, 
    required: true,
    index: true 
  })
  type: UsageType;

  @Prop({ 
    type: String, 
    enum: UsageModel,
    index: true 
  })
  model?: UsageModel;

  @Prop({ type: Number, required: true, default: 1 })
  quantity: number;

  @Prop({ type: Number, default: 0 })
  inputTokens?: number;

  @Prop({ type: Number, default: 0 })
  outputTokens?: number;

  @Prop({ type: Number, default: 0 })
  totalTokens?: number;

  @Prop({ type: Number, default: 0 })
  characters?: number;

  @Prop({ type: Number, default: 0 })
  duration?: number; // in seconds

  @Prop({ type: Number, default: 0 })
  cost?: number; // in cents

  @Prop({ type: String })
  requestId?: string;

  @Prop({ type: String })
  provider?: string; // openai, anthropic, etc.

  @Prop({ type: Object, default: {} })
  metadata: Record<string, any>;

  @Prop({ type: String })
  feature?: string; // voice, screen, chat, etc.

  @Prop({ type: Boolean, default: false })
  isPremium: boolean; // whether this used premium features

  @Prop({ type: Date, default: Date.now, index: true })
  timestamp: Date;

  @Prop({ type: String, index: true })
  billingPeriodId?: string; // for aggregating usage by billing period

  @Prop({ type: Date, index: true })
  billingDate?: Date; // for billing calculations

  @Prop({ type: Boolean, default: false })
  billed: boolean;
}

export const UsageRecordSchema = SchemaFactory.createForClass(UsageRecord);

// Compound indexes for efficient queries
UsageRecordSchema.index({ userId: 1, timestamp: -1 });
UsageRecordSchema.index({ subscriptionId: 1, timestamp: -1 });
UsageRecordSchema.index({ userId: 1, type: 1, timestamp: -1 });
UsageRecordSchema.index({ billingPeriodId: 1, billed: 1 });
UsageRecordSchema.index({ timestamp: -1 });
UsageRecordSchema.index({ billingDate: 1, billed: 1 });

// Aggregate usage by user and time period
UsageRecordSchema.statics.getUsageByPeriod = function(
  userId: string, 
  startDate: Date, 
  endDate: Date,
  type?: UsageType
) {
  const match: any = {
    userId: new Types.ObjectId(userId),
    timestamp: { $gte: startDate, $lte: endDate }
  };
  
  if (type) {
    match.type = type;
  }

  return this.aggregate([
    { $match: match },
    {
      $group: {
        _id: {
          type: '$type',
          model: '$model',
          date: { $dateToString: { format: '%Y-%m-%d', date: '$timestamp' } }
        },
        totalQuantity: { $sum: '$quantity' },
        totalTokens: { $sum: '$totalTokens' },
        totalCharacters: { $sum: '$characters' },
        totalCost: { $sum: '$cost' },
        totalDuration: { $sum: '$duration' },
        count: { $sum: 1 }
      }
    },
    { $sort: { '_id.date': -1 } }
  ]);
};

// Interface for usage record model with static methods
export interface UsageRecordModel extends Model<UsageRecordDocument> {
  getUsageByPeriod(
    userId: string, 
    startDate: Date, 
    endDate: Date,
    type?: UsageType
  ): any;
} 