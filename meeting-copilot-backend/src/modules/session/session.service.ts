import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import {
  Session,
  SessionDocument,
} from '../../database/schemas/session.schema';
import { CreateSessionDto, SessionType } from './dto/create-session.dto';
import { UpdateSessionDto, SessionStatus } from './dto/update-session.dto';
import { UserService } from '../user/user.service';

export interface SessionSummary {
  totalSessions: number;
  activeSessions: number;
  averageSessionDuration: number;
  totalMinutesUsed: number;
}

@Injectable()
export class SessionService {
  constructor(
    @InjectModel(Session.name) private sessionModel: Model<SessionDocument>,
    private userService: UserService,
  ) {}

  /**
   * Create a new AI session
   */
  async createSession(
    userId: string,
    createSessionDto: CreateSessionDto,
  ): Promise<SessionDocument> {
    // Check user usage limits
    const usageLimits = await this.userService.checkUsageLimits(userId);
    if (!usageLimits.canUseMeeting) {
      throw new BadRequestException(
        'Usage limit exceeded. Please upgrade your plan.',
      );
    }

    // Generate unique session ID
    const sessionId = this.generateSessionId();

    // Create session
    const session = new this.sessionModel({
      sessionId,
      userId: new Types.ObjectId(userId),
      status: 'active',
      context: {
        meetingTitle: createSessionDto.context?.meetingTitle,
        participants: createSessionDto.context?.participants,
        meetingType: createSessionDto.context?.meetingType || 'other',
        startTime: new Date(),
      },
      aiRouting: {
        currentService: this.determineAiProvider(createSessionDto),
        routingHistory: [],
        preferences: {
          preferredService:
            createSessionDto.preferences?.aiProvider === 'auto'
              ? undefined
              : createSessionDto.preferences?.aiProvider,
        },
      },
      connections: {},
      performance: {
        totalRequests: 0,
        averageResponseTime: 0,
        errorCount: 0,
        peakConcurrency: 0,
      },
      settings: {
        audioEnabled: createSessionDto.type !== SessionType.SCREEN_ANALYSIS,
        screenAnalysisEnabled: createSessionDto.type !== SessionType.VOICE_ONLY,
        autoSuggestionsEnabled:
          createSessionDto.preferences?.proactiveMode || false,
      },
      startedAt: new Date(),
      lastActivityAt: new Date(),
      duration: 0,
      isActive: true,
    });

    const savedSession = await session.save();

    // Increment user session count
    await this.userService.incrementMeetingCount(userId);

    return savedSession;
  }

  /**
   * Get session by ID
   */
  async findById(sessionId: string): Promise<SessionDocument> {
    const session = await this.sessionModel.findOne({ sessionId }).exec();
    if (!session) {
      throw new NotFoundException('Session not found');
    }
    return session;
  }

  /**
   * Get user's sessions with pagination
   */
  async findUserSessions(
    userId: string,
    page: number = 1,
    limit: number = 10,
    status?: string,
  ): Promise<{
    sessions: SessionDocument[];
    total: number;
    page: number;
    totalPages: number;
  }> {
    const skip = (page - 1) * limit;
    const filter: any = { userId: new Types.ObjectId(userId) };

    if (status) {
      filter.status = status;
    }

    const [sessions, total] = await Promise.all([
      this.sessionModel
        .find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .exec(),
      this.sessionModel.countDocuments(filter).exec(),
    ]);

    return {
      sessions,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  }

  /**
   * Get active sessions for a user
   */
  async getActiveSessions(userId: string): Promise<SessionDocument[]> {
    return this.sessionModel
      .find({
        userId: new Types.ObjectId(userId),
        status: 'active',
      })
      .sort({ createdAt: -1 })
      .exec();
  }

  /**
   * Update session
   */
  async updateSession(
    sessionId: string,
    updateSessionDto: UpdateSessionDto,
  ): Promise<SessionDocument> {
    const session = await this.findById(sessionId);

    // Update status
    if (updateSessionDto.status) {
      session.status = updateSessionDto.status;

      if (updateSessionDto.status === SessionStatus.ENDED) {
        session.endedAt = new Date();
        if (session.context) {
          session.context.currentScreen = {
            title: session.context.currentScreen?.title || 'Session Ended',
            application: session.context.currentScreen?.application || 'Meeting Copilot',
            timestamp: new Date(),
          };
        }

        // Calculate session duration and track usage
        const duration = this.calculateSessionDuration(session);
        await this.userService.trackMeetingUsage(
          session.userId.toString(),
          duration,
        );
      }
    }

    // Update performance metrics
    if (updateSessionDto.metrics) {
      session.performance = {
        ...session.performance,
        ...updateSessionDto.metrics,
      };
    }

    // Update last activity
    session.lastActivityAt = new Date();

    return session.save();
  }

  /**
   * End session
   */
  async endSession(
    sessionId: string,
    reason?: string,
  ): Promise<SessionDocument> {
    const session = await this.findById(sessionId);

    if (session.status === 'ended') {
      return session;
    }

    session.status = 'ended';
    session.endedAt = new Date();
    session.endReason = reason;

    if (session.context) {
      session.context.currentScreen = {
        title: session.context.currentScreen?.title || 'Session Ended',
        application: session.context.currentScreen?.application || 'Meeting Copilot',
        timestamp: new Date(),
      };
    }

    // Calculate and track usage
    const duration = this.calculateSessionDuration(session);
    await this.userService.trackMeetingUsage(
      session.userId.toString(),
      duration,
    );

    return session.save();
  }

  /**
   * Get session statistics for a user
   */
  async getSessionSummary(
    userId: string,
    days: number = 30,
  ): Promise<SessionSummary> {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const [sessions, activeSessions] = await Promise.all([
      this.sessionModel
        .find({
          userId: new Types.ObjectId(userId),
          createdAt: { $gte: startDate },
        })
        .exec(),
      this.sessionModel
        .countDocuments({
          userId: new Types.ObjectId(userId),
          status: 'active',
        })
        .exec(),
    ]);

    // Calculate metrics
    const totalSessions = sessions.length;
    const completedSessions = sessions.filter((s) => s.status === 'ended');

    let totalDuration = 0;
    completedSessions.forEach((session) => {
      totalDuration += this.calculateSessionDuration(session);
    });

    const averageSessionDuration =
      completedSessions.length > 0
        ? totalDuration / completedSessions.length
        : 0;

    return {
      totalSessions,
      activeSessions,
      averageSessionDuration,
      totalMinutesUsed: totalDuration,
    };
  }

  /**
   * Delete old sessions (cleanup)
   */
  async cleanupOldSessions(daysOld: number = 90): Promise<number> {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysOld);

    const result = await this.sessionModel
      .deleteMany({
        createdAt: { $lt: cutoffDate },
        status: { $in: ['ended', 'error'] },
      })
      .exec();

    return result.deletedCount;
  }

  /**
   * Private helper methods
   */
  private generateSessionId(): string {
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private determineAiProvider(
    createSessionDto: CreateSessionDto,
  ): 'openai' | 'gemini' {
    if (createSessionDto.preferences?.aiProvider === 'openai') return 'openai';
    if (createSessionDto.preferences?.aiProvider === 'gemini') return 'gemini';

    // Default routing logic
    if (createSessionDto.type === SessionType.VOICE_ONLY) {
      return 'openai'; // OpenAI better for voice
    } else if (createSessionDto.type === SessionType.SCREEN_ANALYSIS) {
      return 'gemini'; // Gemini better for vision
    } else {
      return 'openai'; // Default to OpenAI for multimodal
    }
  }

  private calculateSessionDuration(session: SessionDocument): number {
    const startTime = (session as any).createdAt.getTime();
    const endTime = session.endedAt?.getTime() || Date.now();
    return Math.round((endTime - startTime) / (1000 * 60)); // minutes
  }
}
