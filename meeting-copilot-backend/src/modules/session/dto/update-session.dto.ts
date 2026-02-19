import { IsEnum, IsOptional, IsNumber, IsObject } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export enum SessionStatus {
  ACTIVE = 'active',
  PAUSED = 'paused',
  ENDED = 'ended',
  ERROR = 'error',
}

export class UpdateSessionDto {
  @ApiPropertyOptional({
    enum: SessionStatus,
    description: 'Session status',
    example: SessionStatus.ACTIVE,
  })
  @IsOptional()
  @IsEnum(SessionStatus)
  status?: SessionStatus;

  @ApiPropertyOptional({
    description: 'Session metrics update',
    example: {
      totalInteractions: 15,
      aiResponseTime: 1.2,
      userSatisfaction: 4.5,
    },
  })
  @IsOptional()
  @IsObject()
  metrics?: {
    totalInteractions?: number;
    aiResponseTime?: number; // seconds
    userSatisfaction?: number; // 1-5 rating
    tokensUsed?: number;
    cost?: number;
  };

  @ApiPropertyOptional({
    description: 'Connection quality metrics',
    example: {
      audioQuality: 'good',
      latency: 120,
      packetsLost: 0,
    },
  })
  @IsOptional()
  @IsObject()
  connection?: {
    audioQuality?: 'excellent' | 'good' | 'fair' | 'poor';
    videoQuality?: 'excellent' | 'good' | 'fair' | 'poor';
    latency?: number; // milliseconds
    packetsLost?: number;
    bandwidth?: number; // kbps
  };

  @ApiPropertyOptional({
    description: 'AI routing information',
    example: {
      primaryProvider: 'openai',
      fallbackUsed: false,
      routingReason: 'user_preference',
    },
  })
  @IsOptional()
  @IsObject()
  routing?: {
    primaryProvider?: 'openai' | 'gemini';
    fallbackUsed?: boolean;
    routingReason?: string;
    switchCount?: number;
  };
}
