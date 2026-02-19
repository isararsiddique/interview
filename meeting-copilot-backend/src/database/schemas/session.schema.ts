import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type SessionDocument = Session & Document;

@Schema({ timestamps: true })
export class Session {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  userId: Types.ObjectId;

  @Prop({ required: true, unique: true })
  sessionId: string;

  @Prop({
    type: String,
    enum: ['active', 'paused', 'ended', 'error'],
    default: 'active',
  })
  status: string;

  @Prop({ type: Object })
  context: {
    meetingTitle?: string;
    meetingPlatform?: 'zoom' | 'teams' | 'meet' | 'webex' | 'other';
    participants?: string[];
    meetingUrl?: string;
    agenda?: string;
    currentScreen?: {
      title: string;
      application: string;
      timestamp: Date;
    };
  };

  @Prop({ type: Object, default: {} })
  aiState: {
    currentProvider?: 'openai' | 'gemini';
    conversationId?: string;
    lastProcessedAt?: Date;
    processingQueue?: number;
    contextWindow?: any[];
  };

  @Prop({ type: Object, default: {} })
  performance: {
    totalRequests?: number;
    averageResponseTime?: number;
    errorCount?: number;
    lastErrorAt?: Date;
    peakConcurrency?: number;
  };

  @Prop({ type: Object, default: {} })
  settings: {
    audioEnabled?: boolean;
    screenCaptureEnabled?: boolean;
    proactiveMode?: boolean;
    responseStyle?: 'concise' | 'detailed' | 'conversational';
    autoSuggestions?: boolean;
  };

  @Prop()
  startedAt: Date;

  @Prop()
  endedAt?: Date;

  @Prop()
  lastActivityAt: Date;

  @Prop({ default: 0 })
  duration: number; // in seconds

  @Prop()
  endReason?: string;

  @Prop({ default: true })
  isActive: boolean;

  // TTL index - sessions expire after 24 hours of inactivity
  @Prop({
    type: Date,
    default: Date.now,
    expires: 86400, // 24 hours in seconds
  })
  expiresAt: Date;
}

export const SessionSchema = SchemaFactory.createForClass(Session);

// Indexes for performance
SessionSchema.index({ userId: 1, status: 1 });
SessionSchema.index({ sessionId: 1 }, { unique: true });
SessionSchema.index({ lastActivityAt: 1 });
SessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
