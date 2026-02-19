import { IsString, IsEnum, IsOptional, IsObject } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export enum SessionType {
  VOICE_ONLY = 'voice_only',
  SCREEN_ANALYSIS = 'screen_analysis',
  MULTIMODAL = 'multimodal',
}

export enum SessionPlatform {
  DESKTOP = 'desktop',
  WEB = 'web',
  MOBILE = 'mobile',
}

export class CreateSessionDto {
  @ApiProperty({
    enum: SessionType,
    description: 'Type of AI session',
    example: SessionType.MULTIMODAL,
  })
  @IsEnum(SessionType)
  type: SessionType;

  @ApiProperty({
    enum: SessionPlatform,
    description: 'Platform where session is initiated',
    example: SessionPlatform.DESKTOP,
  })
  @IsEnum(SessionPlatform)
  platform: SessionPlatform;

  @ApiPropertyOptional({
    description: 'Meeting context information',
    example: {
      meetingTitle: 'Sales Call with ABC Corp',
      participants: ['john@example.com', 'jane@abccorp.com'],
      expectedDuration: 60,
    },
  })
  @IsOptional()
  @IsObject()
  context?: {
    meetingTitle?: string;
    participants?: string[];
    expectedDuration?: number; // minutes
    meetingType?: 'sales' | 'support' | 'internal' | 'other';
    tags?: string[];
  };

  @ApiPropertyOptional({
    description: 'Session preferences',
    example: {
      aiProvider: 'openai',
      responseStyle: 'concise',
      proactiveMode: true,
    },
  })
  @IsOptional()
  @IsObject()
  preferences?: {
    aiProvider?: 'openai' | 'gemini' | 'auto';
    responseStyle?: 'concise' | 'detailed' | 'conversational';
    proactiveMode?: boolean;
    language?: string;
  };
}
