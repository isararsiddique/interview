import {
  IsOptional,
  IsObject,
  IsString,
  IsBoolean,
  IsEnum,
} from 'class-validator';

export enum SubscriptionTier {
  FREE = 'free',
  PRO = 'pro',
  ENTERPRISE = 'enterprise',
}

export class UpdateUserDto {
  @IsOptional()
  @IsObject()
  profile?: {
    firstName?: string;
    lastName?: string;
    avatar?: string;
    role?: string;
    company?: string;
    industry?: string;
  };

  @IsOptional()
  @IsObject()
  preferences?: {
    overlayPosition?: { x: number; y: number };
    overlaySize?: { width: number; height: number };
    theme?: 'light' | 'dark' | 'auto';
    shortcuts?: Record<string, string>;
    aiResponseSpeed?: 'fast' | 'balanced' | 'thorough';
    aiPersonality?: 'concise' | 'professional' | 'friendly';
    autoSaveConversations?: boolean;
  };

  @IsOptional()
  @IsEnum(SubscriptionTier)
  subscriptionTier?: SubscriptionTier;
}
