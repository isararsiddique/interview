import { IsEnum, IsString, IsBoolean, IsOptional, MaxLength } from 'class-validator';

export enum SystemPromptPreset {
  SCHOOL = 'school',
  MEETINGS = 'meetings',
  SALES = 'sales',
  RECRUITING = 'recruiting',
  CUSTOMER_SUPPORT = 'customer_support',
  CUSTOM = 'custom'
}

export class UpdateSystemPromptDto {
  @IsEnum(SystemPromptPreset)
  preset: SystemPromptPreset;

  @IsOptional()
  @IsString()
  @MaxLength(2000, { message: 'Custom prompt cannot exceed 2000 characters' })
  customPrompt?: string;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class UpdateUserPreferencesDto {
  @IsOptional()
  @IsEnum(['light', 'dark', 'system'])
  theme?: 'light' | 'dark' | 'system';

  @IsOptional()
  @IsString()
  language?: string;

  @IsOptional()
  @IsString()
  timezone?: string;
} 