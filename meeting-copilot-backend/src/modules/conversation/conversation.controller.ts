import {
  Controller,
  Get,
  Post,
  Put,
  Body,
  Param,
  Query,
  UseGuards,
  Request,
  BadRequestException,
} from '@nestjs/common';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { ConversationService, AddMessageDto } from './conversation.service';
import { SaveConversationDto } from './dto/save-conversation.dto';

@Controller('conversations')
@UseGuards(JwtAuthGuard)
export class ConversationController {
  constructor(private readonly conversationService: ConversationService) {}

  @Post()
  async saveConversation(
    @Request() req: any,
    @Body() conversationData: SaveConversationDto,
  ) {
    const userId = req.user.userId || req.user.id || (req.user._id as any)?.toString();
    
    if (!userId) {
      throw new BadRequestException('User ID not found in request');
    }

    const conversation = await this.conversationService.saveFullConversation(
      userId,
      conversationData,
    );

    return {
      success: true,
      conversation,
      message: 'Conversation saved successfully',
    };
  }

  @Put(':conversationId')
  async updateConversation(
    @Request() req: any,
    @Param('conversationId') conversationId: string,
    @Body() conversationData: SaveConversationDto,
  ) {
    const userId = req.user.userId || req.user.id || (req.user._id as any)?.toString();
    
    if (!userId) {
      throw new BadRequestException('User ID not found in request');
    }

    if (conversationData.conversationId !== conversationId) {
      throw new BadRequestException('Conversation ID mismatch');
    }

    const conversation = await this.conversationService.saveFullConversation(
      userId,
      conversationData,
    );

    return {
      success: true,
      conversation,
      message: 'Conversation updated successfully',
    };
  }

  @Post(':conversationId/messages')
  async addMessage(
    @Param('conversationId') conversationId: string,
    @Body() messageData: AddMessageDto,
  ) {
    const conversation = await this.conversationService.addMessage(
      conversationId,
      messageData,
    );

    return {
      success: true,
      conversation,
      message: 'Message added successfully',
    };
  }

  @Get(':conversationId')
  async getConversation(@Param('conversationId') conversationId: string) {
    const conversation = await this.conversationService.findByConversationId(
      conversationId,
    );

    return {
      success: true,
      conversation,
    };
  }

  @Get(':conversationId/context')
  async getConversationContext(
    @Param('conversationId') conversationId: string,
    @Query('maxMessages') maxMessages?: number,
  ) {
    const context = await this.conversationService.getConversationContext(
      conversationId,
      maxMessages ? parseInt(maxMessages.toString()) : 10,
    );

    return {
      success: true,
      context,
    };
  }

  @Get()
  async getUserConversations(
    @Request() req: any,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    // Fix: Use the standardized userId field from JWT strategy
    const userId = req.user.userId || req.user.id || (req.user._id as any)?.toString();
    
    console.log('Getting conversations for user:', userId);
    
    if (!userId) {
      throw new BadRequestException('User ID not found in request');
    }

    const result = await this.conversationService.getUserConversations(
      userId,
      page ? parseInt(page.toString()) : 1,
      limit ? parseInt(limit.toString()) : 10,
    );

    console.log(`Found ${result.conversations.length} conversations for user ${userId}`);
    console.log('Sample conversation IDs:', result.conversations.slice(0, 3).map(c => c.conversationId));

    return {
      success: true,
      ...result,
    };
  }

  @Get('search')
  async searchConversations(
    @Request() req: any,
    @Query('q') query: string,
    @Query('limit') limit?: number,
  ) {
    const userId = req.user.userId || req.user.id || (req.user._id as any)?.toString();
    
    const conversations = await this.conversationService.searchConversations(
      userId,
      query,
      limit ? parseInt(limit.toString()) : 10,
    );

    return {
      success: true,
      conversations,
    };
  }

  @Get('analytics')
  async getConversationAnalytics(
    @Request() req: any,
    @Query('days') days?: number,
  ) {
    const userId = req.user.userId || req.user.id || (req.user._id as any)?.toString();
    
    const analytics = await this.conversationService.getConversationAnalytics(
      userId,
      days ? parseInt(days.toString()) : 30,
    );

    return {
      success: true,
      analytics,
    };
  }

  @Post(':conversationId/end')
  async endConversation(@Param('conversationId') conversationId: string) {
    const conversation = await this.conversationService.endConversation(
      conversationId,
    );

    return {
      success: true,
      conversation,
      message: 'Conversation ended successfully',
    };
  }
} 
 