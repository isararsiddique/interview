import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  Request,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiQuery,
} from '@nestjs/swagger';
import { SessionService, SessionSummary } from './session.service';
import { CreateSessionDto } from './dto/create-session.dto';
import { UpdateSessionDto } from './dto/update-session.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@ApiTags('Sessions')
@Controller('sessions')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class SessionController {
  constructor(private readonly sessionService: SessionService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create a new AI session' })
  @ApiResponse({ status: 201, description: 'Session created successfully' })
  @ApiResponse({
    status: 400,
    description: 'Usage limit exceeded or invalid data',
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async createSession(
    @Request() req: any,
    @Body() createSessionDto: CreateSessionDto,
  ) {
    return this.sessionService.createSession(req.user.sub, createSessionDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get user sessions with pagination' })
  @ApiQuery({
    name: 'page',
    required: false,
    type: Number,
    description: 'Page number (default: 1)',
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    description: 'Items per page (default: 10)',
  })
  @ApiQuery({
    name: 'status',
    required: false,
    type: String,
    description: 'Filter by status',
  })
  @ApiResponse({ status: 200, description: 'Sessions retrieved successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getUserSessions(
    @Request() req: any,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('status') status?: string,
  ) {
    return this.sessionService.findUserSessions(
      req.user.sub,
      page || 1,
      limit || 10,
      status,
    );
  }

  @Get('active')
  @ApiOperation({ summary: 'Get active sessions for user' })
  @ApiResponse({
    status: 200,
    description: 'Active sessions retrieved successfully',
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getActiveSessions(@Request() req: any) {
    return this.sessionService.getActiveSessions(req.user.sub);
  }

  @Get('summary')
  @ApiOperation({ summary: 'Get session statistics summary' })
  @ApiQuery({
    name: 'days',
    required: false,
    type: Number,
    description: 'Number of days to analyze (default: 30)',
  })
  @ApiResponse({
    status: 200,
    description: 'Session summary retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        totalSessions: { type: 'number' },
        activeSessions: { type: 'number' },
        averageSessionDuration: { type: 'number' },
        totalMinutesUsed: { type: 'number' },
      },
    },
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getSessionSummary(
    @Request() req: any,
    @Query('days') days?: number,
  ): Promise<SessionSummary> {
    return this.sessionService.getSessionSummary(req.user.sub, days || 30);
  }

  @Get(':sessionId')
  @ApiOperation({ summary: 'Get session by ID' })
  @ApiResponse({ status: 200, description: 'Session retrieved successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Session not found' })
  async getSession(@Param('sessionId') sessionId: string) {
    return this.sessionService.findById(sessionId);
  }

  @Put(':sessionId')
  @ApiOperation({ summary: 'Update session' })
  @ApiResponse({ status: 200, description: 'Session updated successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Session not found' })
  async updateSession(
    @Param('sessionId') sessionId: string,
    @Body() updateSessionDto: UpdateSessionDto,
  ) {
    return this.sessionService.updateSession(sessionId, updateSessionDto);
  }

  @Put(':sessionId/end')
  @ApiOperation({ summary: 'End session' })
  @ApiResponse({ status: 200, description: 'Session ended successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Session not found' })
  async endSession(
    @Param('sessionId') sessionId: string,
    @Body('reason') reason?: string,
  ) {
    return this.sessionService.endSession(sessionId, reason);
  }

  @Delete('cleanup')
  @ApiOperation({ summary: 'Cleanup old sessions (Admin only)' })
  @ApiQuery({
    name: 'daysOld',
    required: false,
    type: Number,
    description: 'Days old to cleanup (default: 90)',
  })
  @ApiResponse({ status: 200, description: 'Cleanup completed successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async cleanupOldSessions(@Query('daysOld') daysOld?: number) {
    const deletedCount = await this.sessionService.cleanupOldSessions(
      daysOld || 90,
    );
    return { deletedCount, message: `Cleaned up ${deletedCount} old sessions` };
  }
}
