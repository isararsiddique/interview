import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  UseGuards,
  Request,
  HttpCode,
  HttpStatus,
  Query,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { UserService, AuthResult, UserStats } from './user.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto, SubscriptionTier } from './dto/update-user.dto';
import { LoginUserDto } from './dto/login-user.dto';
import { UpdateSystemPromptDto, UpdateUserPreferencesDto } from './dto/update-system-prompt.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { ChangePasswordDto } from './dto/change-password.dto';
import { 
  SendVerificationEmailDto, 
  VerifyEmailDto, 
  ForgotPasswordDto, 
  ResetPasswordDto 
} from './dto/email-verification.dto';

@ApiTags('Users')
@Controller('users')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Post('register')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Register a new user' })
  @ApiResponse({
    status: 201,
    description: 'User successfully registered. Email verification required.',
    schema: {
      type: 'object',
      properties: {
        message: { type: 'string' },
        emailSent: { type: 'boolean' },
      },
    },
  })
  @ApiResponse({ status: 409, description: 'User already exists' })
  async register(@Body() createUserDto: CreateUserDto): Promise<{ message: string; emailSent: boolean }> {
    return this.userService.register(createUserDto);
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Login user' })
  @ApiResponse({
    status: 200,
    description: 'User successfully logged in',
    schema: {
      type: 'object',
      properties: {
        user: { type: 'object' },
        accessToken: { type: 'string' },
        refreshToken: { type: 'string' },
      },
    },
  })
  @ApiResponse({ status: 401, description: 'Invalid credentials or email not verified' })
  async login(@Body() loginUserDto: LoginUserDto): Promise<AuthResult> {
    return this.userService.login(loginUserDto);
  }

  @Post('refresh-token')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Refresh access token' })
  @ApiResponse({
    status: 200,
    description: 'Token successfully refreshed',
    schema: {
      type: 'object',
      properties: {
        accessToken: { type: 'string' },
      },
    },
  })
  @ApiResponse({ status: 401, description: 'Invalid refresh token' })
  async refreshToken(
    @Body('refreshToken') refreshToken: string,
  ): Promise<{ accessToken: string }> {
    return this.userService.refreshToken(refreshToken);
  }

  @Get('profile')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get user profile' })
  @ApiResponse({
    status: 200,
    description: 'User profile retrieved successfully',
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getProfile(@Request() req: any) {
    return this.userService.findById(req.user._id);
  }

  @Put('profile')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update user profile' })
  @ApiResponse({
    status: 200,
    description: 'User profile updated successfully',
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'User not found' })
  async updateProfile(
    @Request() req: any,
    @Body() updateUserDto: UpdateUserDto,
  ) {
    return this.userService.updateUser(req.user._id, updateUserDto);
  }

  @Put('change-password')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Change user password' })
  @ApiResponse({
    status: 200,
    description: 'Password changed successfully',
  })
  @ApiResponse({ status: 401, description: 'Unauthorized or invalid current password' })
  async changePassword(
    @Request() req: any,
    @Body() changePasswordDto: ChangePasswordDto,
  ): Promise<{ message: string }> {
    await this.userService.changePassword(
      req.user._id,
      changePasswordDto.currentPassword,
      changePasswordDto.newPassword,
    );
    return { message: 'Password changed successfully' };
  }

  @Get('stats')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get user statistics' })
  @ApiResponse({
    status: 200,
    description: 'User statistics retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        totalMeetings: { type: 'number' },
        totalMinutes: { type: 'number' },
        meetingsThisMonth: { type: 'number' },
        subscriptionStatus: { type: 'string' },
        accountAge: { type: 'number' },
      },
    },
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getStats(@Request() req: any): Promise<UserStats> {
    return this.userService.getUserStats(req.user._id);
  }

  @Get('usage-limits')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Check user usage limits' })
  @ApiResponse({
    status: 200,
    description: 'Usage limits retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        canUseMeeting: { type: 'boolean' },
        remainingMinutes: { type: 'number' },
        resetDate: { type: 'string', format: 'date-time' },
      },
    },
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getUsageLimits(@Request() req: any) {
    return this.userService.checkUsageLimits(req.user._id);
  }

  @Put('onboarding/:step')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update onboarding progress' })
  @ApiResponse({
    status: 200,
    description: 'Onboarding progress updated successfully',
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'User not found' })
  async updateOnboarding(
    @Request() req: any,
    @Param('step') step: string,
    @Body('isCompleted') isCompleted?: boolean,
  ) {
    return this.userService.updateOnboarding(req.user._id, step, isCompleted);
  }

  @Put('subscription')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update user subscription' })
  @ApiResponse({
    status: 200,
    description: 'Subscription updated successfully',
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'User not found' })
  async updateSubscription(
    @Request() req: any,
    @Body()
    body: {
      tier: SubscriptionTier;
      dodoCustomerId?: string;
      dodoSubscriptionId?: string;
    },
  ) {
    return this.userService.updateSubscription(
      req.user._id,
      body.tier,
      body.dodoCustomerId,
      body.dodoSubscriptionId,
    );
  }

  @Put('api-keys')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update user API keys' })
  @ApiResponse({ status: 200, description: 'API keys updated successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'User not found' })
  async updateApiKeys(
    @Request() req: any,
    @Body()
    body: {
      openaiApiKey?: string;
      geminiApiKey?: string;
    },
  ) {
    return this.userService.updateApiKeys(
      req.user._id,
      body.openaiApiKey,
      body.geminiApiKey,
    );
  }

  @Post('track-meeting')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Track meeting usage' })
  @ApiResponse({
    status: 200,
    description: 'Meeting usage tracked successfully',
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'User not found' })
  async trackMeeting(
    @Request() req: any,
    @Body() body: { minutesUsed: number },
  ) {
    await this.userService.trackMeetingUsage(req.user._id, body.minutesUsed);
    await this.userService.incrementMeetingCount(req.user._id);
    return { success: true };
  }

  @Get('system-prompt')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get user system prompt settings' })
  @ApiResponse({
    status: 200,
    description: 'System prompt settings retrieved successfully',
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getSystemPrompt(@Request() req: any) {
    return this.userService.getSystemPrompt(req.user._id);
  }

  @Put('system-prompt')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update user system prompt settings' })
  @ApiResponse({
    status: 200,
    description: 'System prompt updated successfully',
  })
  @ApiResponse({ status: 400, description: 'Invalid prompt data' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'User not found' })
  async updateSystemPrompt(
    @Request() req: any,
    @Body() updateSystemPromptDto: UpdateSystemPromptDto,
  ) {
    const user = await this.userService.updateSystemPrompt(req.user._id, updateSystemPromptDto);
    return user;
  }

  @Put('preferences')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update user preferences' })
  @ApiResponse({
    status: 200,
    description: 'Preferences updated successfully',
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'User not found' })
  async updatePreferences(
    @Request() req: any,
    @Body() updatePreferencesDto: UpdateUserPreferencesDto,
  ) {
    return this.userService.updatePreferences(req.user._id, updatePreferencesDto);
  }

  @Delete('account')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete user account' })
  @ApiResponse({
    status: 204,
    description: 'User account deleted successfully',
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'User not found' })
  async deleteAccount(@Request() req: any): Promise<void> {
    await this.userService.deleteUser(req.user._id);
  }

  @Get('sessions')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get active sessions' })
  @ApiResponse({
    status: 200,
    description: 'Active sessions retrieved successfully',
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getActiveSessions(@Request() req: any) {
    return this.userService.getActiveSessions(req.user._id);
  }

  @Delete('sessions/:sessionId')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Terminate a session' })
  @ApiResponse({
    status: 200,
    description: 'Session terminated successfully',
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async terminateSession(
    @Request() req: any,
    @Param('sessionId') sessionId: string,
  ): Promise<{ message: string }> {
    await this.userService.terminateSession(req.user._id, sessionId);
    return { message: 'Session terminated successfully' };
  }

  @Post('send-verification-email')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Send email verification' })
  @ApiResponse({
    status: 200,
    description: 'Verification email sent successfully',
  })
  @ApiResponse({ status: 404, description: 'User not found' })
  @ApiResponse({ status: 400, description: 'Email already verified' })
  async sendVerificationEmail(@Body() sendVerificationEmailDto: SendVerificationEmailDto) {
    return this.userService.sendVerificationEmail(sendVerificationEmailDto.email);
  }

  @Post('verify-email')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Verify email with token' })
  @ApiResponse({
    status: 200,
    description: 'Email verified successfully',
  })
  @ApiResponse({ status: 400, description: 'Invalid or expired token' })
  async verifyEmail(@Body() verifyEmailDto: VerifyEmailDto) {
    return this.userService.verifyEmail(verifyEmailDto.token);
  }

  @Post('forgot-password')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Send password reset email' })
  @ApiResponse({
    status: 200,
    description: 'Password reset email sent if account exists',
  })
  async forgotPassword(@Body() forgotPasswordDto: ForgotPasswordDto) {
    return this.userService.sendPasswordResetEmail(forgotPasswordDto.email);
  }

  @Post('reset-password')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Reset password with token' })
  @ApiResponse({
    status: 200,
    description: 'Password reset successfully',
  })
  @ApiResponse({ status: 400, description: 'Invalid or expired token' })
  async resetPassword(@Body() resetPasswordDto: ResetPasswordDto) {
    return this.userService.resetPassword(resetPasswordDto.token, resetPasswordDto.newPassword);
  }

  @Post('resend-verification-email')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Resend verification email' })
  @ApiResponse({
    status: 200,
    description: 'Verification email resent successfully',
  })
  async resendVerificationEmail(@Body() sendVerificationEmailDto: SendVerificationEmailDto) {
    return this.userService.resendVerificationEmail(sendVerificationEmailDto.email);
  }
}
