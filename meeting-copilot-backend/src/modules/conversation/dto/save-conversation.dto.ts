import { IsString, IsArray, ValidateNested, IsOptional, IsNumber } from 'class-validator';
import { Type } from 'class-transformer';

class AttachedFileDto {
  @IsString()
  name: string;

  @IsString()
  path: string;

  @IsString()
  type: string;

  @IsNumber()
  size: number;
}

class MessageDto {
  @IsString()
  id: string;

  @IsString()
  role: 'user' | 'assistant' | 'system';

  @IsString()
  content: string;

  @IsNumber()
  timestamp: number;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => AttachedFileDto)
  attachedFiles?: AttachedFileDto[];
}

export class SaveConversationDto {
  @IsString()
  conversationId: string;

  @IsString()
  title: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => MessageDto)
  messages: MessageDto[];

  @IsNumber()
  createdAt: number;

  @IsNumber()
  updatedAt: number;
}

