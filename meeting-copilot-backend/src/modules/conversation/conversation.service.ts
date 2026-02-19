import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import {
  Conversation,
  ConversationDocument,
  Message,
} from '../../database/schemas/conversation.schema';
import { SessionService } from '../session/session.service';

export interface AddMessageDto {
  role: 'user' | 'assistant' | 'system';
  content: string;
  type: 'text' | 'audio' | 'screen' | 'multimodal';
  metadata?: {
    audioUrl?: string;
    screenCapture?: string;
    processingTime?: number;
    aiProvider?: 'openai' | 'gemini';
    model?: string;
    tokenCount?: number;
    confidence?: number;
  };
}

export interface ConversationSummary {
  totalMessages: number;
  duration: number;
  keyTopics: string[];
  actionItems: Array<{
    task: string;
    assignee?: string;
    dueDate?: Date;
    status: 'pending' | 'completed';
  }>;
  sentiment: 'positive' | 'neutral' | 'negative';
}

@Injectable()
export class ConversationService {
  private readonly logger = new Logger(ConversationService.name);

  constructor(
    @InjectModel(Conversation.name)
    private conversationModel: Model<ConversationDocument>,
    private sessionService: SessionService,
  ) {}

  /**
   * Create a new conversation for a session
   */
  async createConversation(
    userId: string,
    sessionId: string,
  ): Promise<ConversationDocument> {
    const conversationId = this.generateConversationId(sessionId);

    const conversation = new this.conversationModel({
      userId: new Types.ObjectId(userId),
      sessionId: new Types.ObjectId(sessionId),
      conversationId,
      messages: [],
      context: {},
      summary: {
        totalMessages: 0,
        duration: 0,
        keyTopics: [],
        sentiment: 'neutral',
        engagement: 0,
        actionItemsCount: 0,
      },
      aiMetrics: {
        totalRequests: 0,
        openaiRequests: 0,
        geminiRequests: 0,
        averageResponseTime: 0,
        totalTokensUsed: 0,
        estimatedCost: 0,
      },
      isActive: true,
    });

    return conversation.save();
  }

  /**
   * Save or update a full conversation (upsert operation)
   * Used by desktop app to sync conversations from local SQLite to backend
   */
  async saveFullConversation(
    userId: string,
    conversationData: {
      conversationId: string;
      title?: string;
      messages: any[];
      createdAt: number;
      updatedAt: number;
    },
  ): Promise<ConversationDocument> {
    this.logger.log(`Saving conversation ${conversationData.conversationId} for user ${userId}`);

    const existingConversation = await this.conversationModel
      .findOne({ conversationId: conversationData.conversationId })
      .exec();

    if (existingConversation) {
      this.logger.log(`Updating existing conversation ${conversationData.conversationId}`);

      existingConversation.messages = conversationData.messages.map((msg) => ({
        id: msg.id,
        role: msg.role,
        content: msg.content,
        timestamp: new Date(msg.timestamp),
        type: 'text',
        metadata: msg.attachedFiles && msg.attachedFiles.length > 0
          ? { attachedFiles: msg.attachedFiles }
          : undefined,
      }));

      existingConversation.summary.totalMessages = conversationData.messages.length;
      existingConversation.updatedAt = new Date(conversationData.updatedAt);

      await this.updateConversationContext(existingConversation);

      return existingConversation.save();
    } else {
      this.logger.log(`Creating new conversation ${conversationData.conversationId}`);

      const newConversation = new this.conversationModel({
        userId: new Types.ObjectId(userId),
        conversationId: conversationData.conversationId,
        messages: conversationData.messages.map((msg) => ({
          id: msg.id,
          role: msg.role,
          content: msg.content,
          timestamp: new Date(msg.timestamp),
          type: 'text',
          metadata: msg.attachedFiles && msg.attachedFiles.length > 0
            ? { attachedFiles: msg.attachedFiles }
            : undefined,
        })),
        context: {
          meetingTitle: conversationData.title || 'Desktop Conversation',
        },
        summary: {
          totalMessages: conversationData.messages.length,
          duration: 0,
          keyTopics: [],
          sentiment: 'neutral',
          engagement: 0,
          actionItemsCount: 0,
        },
        aiMetrics: {
          totalRequests: 0,
          openaiRequests: 0,
          geminiRequests: 0,
          averageResponseTime: 0,
          totalTokensUsed: 0,
          estimatedCost: 0,
        },
        isActive: true,
        createdAt: new Date(conversationData.createdAt),
        updatedAt: new Date(conversationData.updatedAt),
      });

      await this.updateConversationContext(newConversation);

      return newConversation.save();
    }
  }

  /**
   * Add a message to the conversation
   */
  async addMessage(
    conversationId: string,
    messageData: AddMessageDto,
  ): Promise<ConversationDocument> {
    const conversation = await this.findByConversationId(conversationId);

    const message: Message = {
      id: this.generateMessageId(),
      role: messageData.role,
      content: messageData.content,
      timestamp: new Date(),
      type: messageData.type,
      metadata: messageData.metadata,
    };

    conversation.messages.push(message);
    conversation.summary.totalMessages = conversation.messages.length;

    // Update AI metrics if it's an AI response
    if (messageData.role === 'assistant' && messageData.metadata) {
      this.updateAiMetrics(conversation, messageData.metadata);
    }

    // Update context if needed
    await this.updateConversationContext(conversation);

    return conversation.save();
  }

  /**
   * Get conversation by ID
   */
  async findByConversationId(
    conversationId: string,
  ): Promise<ConversationDocument> {
    const conversation = await this.conversationModel
      .findOne({ conversationId })
      .exec();

    if (!conversation) {
      throw new NotFoundException('Conversation not found');
    }

    return conversation;
  }

  /**
   * Get conversation history for context
   */
  async getConversationContext(
    conversationId: string,
    maxMessages: number = 10,
  ): Promise<Message[]> {
    const conversation = await this.findByConversationId(conversationId);

    // Return the last N messages for context
    return conversation.messages
      .slice(-maxMessages)
      .filter((msg) => msg.role !== 'system'); // Exclude system messages from context
  }

  /**
   * Get user's conversations with pagination
   */
  async getUserConversations(
    userId: string,
    page: number = 1,
    limit: number = 10,
  ): Promise<{
    conversations: ConversationDocument[];
    total: number;
    page: number;
    totalPages: number;
  }> {
    const skip = (page - 1) * limit;

    const [conversations, total] = await Promise.all([
      this.conversationModel
        .find({ userId: new Types.ObjectId(userId) })
        .select('conversationId messages context summary aiMetrics isActive endedAt createdAt updatedAt')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .exec(),
      this.conversationModel
        .countDocuments({ userId: new Types.ObjectId(userId) })
        .exec(),
    ]);

    // Log the first conversation to debug the conversationId field
    if (conversations.length > 0) {
      this.logger.log(`Sample conversation data:`, {
        id: conversations[0]._id,
        conversationId: conversations[0].conversationId,
        messageCount: conversations[0].messages?.length || 0,
        createdAt: conversations[0].createdAt
      });
    }

    return {
      conversations,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  }

  /**
   * End conversation and generate summary
   */
  async endConversation(
    conversationId: string,
  ): Promise<ConversationDocument> {
    const conversation = await this.findByConversationId(conversationId);

    (conversation as any).isActive = false;
    conversation.endedAt = new Date();

    // Generate final summary
    await this.generateConversationSummary(conversation);

    return conversation.save();
  }

  /**
   * Search conversations by content
   */
  async searchConversations(
    userId: string,
    query: string,
    limit: number = 10,
  ): Promise<ConversationDocument[]> {
    return this.conversationModel
      .find({
        userId: new Types.ObjectId(userId),
        $or: [
          { 'messages.content': { $regex: query, $options: 'i' } },
          { 'context.keyPoints': { $regex: query, $options: 'i' } },
          { 'summary.keyTopics': { $regex: query, $options: 'i' } },
        ],
      })
      .sort({ createdAt: -1 })
      .limit(limit)
      .exec();
  }

  /**
   * Get conversation analytics
   */
  async getConversationAnalytics(
    userId: string,
    days: number = 30,
  ): Promise<{
    totalConversations: number;
    totalMessages: number;
    averageMessagesPerConversation: number;
    totalAiRequests: number;
    totalTokensUsed: number;
    estimatedTotalCost: number;
    topTopics: string[];
  }> {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const conversations = await this.conversationModel
      .find({
        userId: new Types.ObjectId(userId),
        createdAt: { $gte: startDate },
      })
      .exec();

    const totalConversations = conversations.length;
    const totalMessages = conversations.reduce(
      (sum, conv) => sum + (conv.summary?.totalMessages || 0),
      0,
    );
    const totalAiRequests = conversations.reduce(
      (sum, conv) => sum + (conv.aiMetrics?.totalRequests || 0),
      0,
    );
    const totalTokensUsed = conversations.reduce(
      (sum, conv) => sum + (conv.aiMetrics?.totalTokensUsed || 0),
      0,
    );
    const estimatedTotalCost = conversations.reduce(
      (sum, conv) => sum + (conv.aiMetrics?.estimatedCost || 0),
      0,
    );

    // Extract top topics
    const allTopics = conversations.flatMap((conv) => conv.summary?.keyTopics || []);
    const topicCounts = allTopics.reduce((acc, topic) => {
      if (topic) {
        acc[topic] = (acc[topic] || 0) + 1;
      }
      return acc;
    }, {} as Record<string, number>);

    const topTopics = Object.entries(topicCounts)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 10)
      .map(([topic]) => topic);

    return {
      totalConversations,
      totalMessages,
      averageMessagesPerConversation:
        totalConversations > 0 ? totalMessages / totalConversations : 0,
      totalAiRequests,
      totalTokensUsed,
      estimatedTotalCost,
      topTopics,
    };
  }

  /**
   * Clean up old conversations
   */
  async cleanupOldConversations(daysOld: number = 90): Promise<number> {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysOld);

    const result = await this.conversationModel
      .deleteMany({
        createdAt: { $lt: cutoffDate },
        isActive: false,
      })
      .exec();

    return result.deletedCount;
  }

  /**
   * Private helper methods
   */
  private generateConversationId(sessionId: string): string {
    return `conv_${sessionId}_${Date.now()}`;
  }

  private generateMessageId(): string {
    return `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private updateAiMetrics(
    conversation: ConversationDocument,
    metadata: AddMessageDto['metadata'],
  ): void {
    if (!conversation.aiMetrics) {
      conversation.aiMetrics = {
        totalRequests: 0,
        openaiRequests: 0,
        geminiRequests: 0,
        averageResponseTime: 0,
        totalTokensUsed: 0,
        estimatedCost: 0,
      };
    }

    conversation.aiMetrics.totalRequests = (conversation.aiMetrics.totalRequests || 0) + 1;

    if (metadata?.aiProvider === 'openai') {
      conversation.aiMetrics.openaiRequests = (conversation.aiMetrics.openaiRequests || 0) + 1;
    } else if (metadata?.aiProvider === 'gemini') {
      conversation.aiMetrics.geminiRequests = (conversation.aiMetrics.geminiRequests || 0) + 1;
    }

    if (metadata?.processingTime) {
      const currentAvg = conversation.aiMetrics.averageResponseTime || 0;
      const totalRequests = conversation.aiMetrics.totalRequests || 1;
      conversation.aiMetrics.averageResponseTime =
        (currentAvg * (totalRequests - 1) + metadata.processingTime) /
        totalRequests;
    }

    if (metadata?.tokenCount) {
      conversation.aiMetrics.totalTokensUsed = (conversation.aiMetrics.totalTokensUsed || 0) + metadata.tokenCount;
    }
  }

  private async updateConversationContext(
    conversation: ConversationDocument,
  ): Promise<void> {
    // Extract key points from recent messages
    const recentMessages = conversation.messages.slice(-5);
    const userMessages = recentMessages.filter((msg) => msg.role === 'user');

    // Simple keyword extraction (in production, you'd use NLP)
    const keywords = userMessages
      .flatMap((msg) => msg.content.toLowerCase().split(/\s+/))
      .filter((word) => word.length > 3)
      .filter((word, index, arr) => arr.indexOf(word) === index)
      .slice(0, 10);

    if (keywords.length > 0) {
      conversation.context.keyPoints = keywords;
    }

    // Update summary topics
    conversation.summary.keyTopics = keywords.slice(0, 5);
  }

  private async generateConversationSummary(
    conversation: ConversationDocument,
  ): Promise<void> {
    // Calculate duration
    if (conversation.messages.length > 0) {
      const firstMessage = conversation.messages[0];
      const lastMessage = conversation.messages[conversation.messages.length - 1];
      conversation.summary.duration =
        (lastMessage.timestamp.getTime() - firstMessage.timestamp.getTime()) /
        1000; // seconds
    }

    // Analyze sentiment (simple implementation)
    const userMessages = conversation.messages.filter(
      (msg) => msg.role === 'user',
    );
    const positiveWords = ['good', 'great', 'excellent', 'thank', 'perfect'];
    const negativeWords = ['bad', 'terrible', 'awful', 'problem', 'issue'];

    let positiveCount = 0;
    let negativeCount = 0;

    userMessages.forEach((msg) => {
      const content = msg.content.toLowerCase();
      positiveWords.forEach((word) => {
        if (content.includes(word)) positiveCount++;
      });
      negativeWords.forEach((word) => {
        if (content.includes(word)) negativeCount++;
      });
    });

    if (positiveCount > negativeCount) {
      conversation.summary.sentiment = 'positive';
    } else if (negativeCount > positiveCount) {
      conversation.summary.sentiment = 'negative';
    } else {
      conversation.summary.sentiment = 'neutral';
    }

    // Calculate engagement score
    conversation.summary.engagement = Math.min(
      100,
      (conversation.messages.length / 10) * 100,
    );
  }
} 
 