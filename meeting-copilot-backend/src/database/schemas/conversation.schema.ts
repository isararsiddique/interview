import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type ConversationDocument = Conversation & Document & {
  createdAt: Date;
  updatedAt: Date;
};

export interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: Date;
  type: 'text' | 'audio' | 'screen' | 'multimodal';
  metadata?: {
    audioUrl?: string;
    screenCapture?: string;
    processingTime?: number;
    aiProvider?: 'openai' | 'gemini';
    model?: string;
    tokenCount?: number;
    confidence?: number;
    attachedFiles?: Array<{
      name: string;
      path: string;
      type: string;
      size: number;
    }>;
  };
}

@Schema({ timestamps: true })
export class Conversation {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  userId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Session', required: false })
  sessionId?: Types.ObjectId;

  @Prop({ required: true })
  conversationId: string;

  @Prop({ type: [Object], default: [] })
  messages: Message[];

  @Prop({ type: Object, default: {} })
  context: {
    meetingTitle?: string;
    participants?: string[];
    currentTopic?: string;
    keyPoints?: string[];
    actionItems?: Array<{
      task: string;
      assignee?: string;
      dueDate?: Date;
      status: 'pending' | 'completed';
    }>;
  };

  @Prop({ type: Object, default: {} })
  summary: {
    totalMessages?: number;
    duration?: number; // in seconds
    keyTopics?: string[];
    sentiment?: 'positive' | 'neutral' | 'negative';
    engagement?: number; // 0-100 score
    actionItemsCount?: number;
  };

  @Prop({ type: Object, default: {} })
  aiMetrics: {
    totalRequests?: number;
    openaiRequests?: number;
    geminiRequests?: number;
    averageResponseTime?: number;
    totalTokensUsed?: number;
    estimatedCost?: number;
  };

  @Prop({ default: true })
  isActive: boolean;

  @Prop()
  endedAt?: Date;

  // TTL index - conversations expire after user's retention period
  @Prop({
    type: Date,
    default: () => new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days default
  })
  expiresAt: Date;
}

export const ConversationSchema = SchemaFactory.createForClass(Conversation);

// Indexes for performance
ConversationSchema.index({ userId: 1, sessionId: 1 });
ConversationSchema.index({ conversationId: 1 }, { unique: true });
ConversationSchema.index({ createdAt: -1 });
ConversationSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
