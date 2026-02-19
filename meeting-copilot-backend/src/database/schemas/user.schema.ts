import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type UserDocument = User & Document;

@Schema({ timestamps: true })
export class User {
  @Prop({ required: true, unique: true })
  email: string;

  @Prop({ required: true })
  passwordHash: string;

  @Prop()
  name?: string;

  @Prop({ type: Object })
  profile: {
    firstName: string;
    lastName: string;
    avatar?: string;
    role?: string;
    company?: string;
    industry?: string;
  };

  @Prop({ type: Object, default: {} })
  preferences: {
    overlayPosition?: { x: number; y: number };
    overlaySize?: { width: number; height: number };
    theme?: 'light' | 'dark' | 'auto';
    language?: string;
    timezone?: string;
    shortcuts?: Record<string, string>;
    aiSettings?: {
      preferredVoice?: string;
      responseStyle?: 'concise' | 'detailed' | 'conversational';
      autoSuggestions?: boolean;
      proactiveMode?: boolean;
      temperature?: number;
    };
    privacy?: {
      storeConversations?: boolean;
      shareAnalytics?: boolean;
      autoDeleteAfter?: number; // days
    };
    performance?: {
      audioQuality?: 'low' | 'medium' | 'high';
      screenCaptureRate?: number; // FPS
      maxConcurrentRequests?: number;
    };
  };

  @Prop({ type: Object, default: {} })
  subscription: {
    plan?: 'free' | 'pro' | 'enterprise';
    status?: 'active' | 'canceled' | 'past_due' | 'trialing';
    dodoCustomerId?: string;
    dodoSubscriptionId?: string;
    currentPeriodStart?: Date;
    currentPeriodEnd?: Date;
    cancelAtPeriodEnd?: boolean;
    trialEndsAt?: Date;
  };

  @Prop({ type: Object, default: {} })
  onboarding: {
    completed?: boolean;
    currentStep?: string;
    completedAt?: Date;
    permissions?: {
      screen?: boolean;
      audio?: boolean;
      notifications?: boolean;
    };
  };

  @Prop({ type: Object, default: {} })
  usage: {
    meetingsThisMonth?: number;
    minutesThisMonth?: number;
    lastResetDate?: Date;
    totalMeetings?: number;
    totalMinutes?: number;
  };

  @Prop({ type: Object, default: {} })
  apiKeys: {
    openaiApiKey?: string; // Encrypted
    geminiApiKey?: string; // Encrypted
  };

  @Prop({ 
    type: Object,
    default: () => ({
      preset: 'school',
      customPrompt: '',
      isActive: true
    })
  })
  systemPrompt: {
    preset: 'school' | 'meetings' | 'sales' | 'recruiting' | 'customer_support' | 'custom';
    customPrompt: string;
    isActive: boolean;
  };

  @Prop({ 
    type: [{
      sessionId: String,
      device: String,
      browser: String,
      ipAddress: String,
      lastActivity: { type: Date, default: Date.now },
      isActive: { type: Boolean, default: true }
    }],
    default: []
  })
  activeSessions: {
    sessionId: string;
    device: string;
    browser: string;
    ipAddress: string;
    lastActivity: Date;
    isActive: boolean;
  }[];

  @Prop()
  currentSessionId?: string;

  @Prop({ default: Date.now })
  lastActiveAt: Date;

  @Prop({ default: true })
  isActive: boolean;

  @Prop({ default: false })
  isEmailVerified: boolean;

  @Prop()
  emailVerificationToken?: string;

  @Prop()
  passwordResetToken?: string;

  @Prop()
  passwordResetExpires?: Date;
}

export const UserSchema = SchemaFactory.createForClass(User);
