import {
  Injectable,
  ConflictException,
  NotFoundException,
  UnauthorizedException,
  BadRequestException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as bcrypt from 'bcrypt';
import { randomBytes } from 'crypto';
import { JwtService } from '@nestjs/jwt';
import { User, UserDocument } from '../../database/schemas/user.schema';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto, SubscriptionTier } from './dto/update-user.dto';
import { LoginUserDto } from './dto/login-user.dto';
import { EmailService } from '../../shared/services/email.service';

export interface AuthResult {
  user: UserDocument;
  accessToken: string;
  refreshToken?: string;
}

export interface UserStats {
  totalMeetings: number;
  totalMinutes: number;
  meetingsThisMonth: number;
  subscriptionStatus: string;
  accountAge: number; // days
}

@Injectable()
export class UserService {
  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    private jwtService: JwtService,
    private emailService: EmailService,
  ) {}

  /**
   * Register a new user
   */
  async register(createUserDto: CreateUserDto): Promise<{ message: string; emailSent: boolean }> {
    const { email, password, profile } = createUserDto;

    // Check if user already exists
    const existingUser = await this.userModel.findOne({ email }).exec();
    if (existingUser) {
      throw new ConflictException('User with this email already exists');
    }

    // Hash password
    const saltRounds = 12;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // Generate email verification token
    const emailVerificationToken = randomBytes(32).toString('hex');

    // Create user (not verified initially)
    const user = new this.userModel({
      email,
      passwordHash: hashedPassword,
      profile: profile || {},
      isEmailVerified: false,
      emailVerificationToken,
      subscription: {
        plan: 'free',
        status: 'active',
      },
      onboarding: {
        completed: false,
        currentStep: 'email-verification',
      },
      preferences: {
        aiSettings: {
          responseStyle: 'conversational',
          autoSuggestions: true,
          proactiveMode: false,
          temperature: 0.7,
        },
        privacy: {
          storeConversations: true,
          shareAnalytics: false,
          autoDeleteAfter: 30,
        },
        performance: {
          audioQuality: 'high',
          screenCaptureRate: 30,
          maxConcurrentRequests: 3,
        },
      },
      usage: {
        meetingsThisMonth: 0,
        minutesThisMonth: 0,
        totalMeetings: 0,
        totalMinutes: 0,
        lastResetDate: new Date(),
      },
    });

    const savedUser = await user.save();

    // Send verification email
    const emailSent = await this.emailService.sendVerificationEmail(
      email,
      emailVerificationToken,
      profile?.firstName
    );

    return {
      message: 'Registration successful. Please check your email to verify your account.',
      emailSent,
    };
  }

  /**
   * Login user
   */
  async login(
    loginUserDto: LoginUserDto,
    device = 'Unknown',
    browser = 'Unknown',
    ipAddress = 'Unknown'
  ): Promise<AuthResult & { sessionId: string }> {
    const { email, password } = loginUserDto;

    // Find user
    const user = await this.userModel.findOne({ email }).exec();
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // Check if email is verified
    if (!user.isEmailVerified) {
      throw new UnauthorizedException('Please verify your email address before logging in');
    }

    // Generate session ID
    const sessionId = randomBytes(32).toString('hex');

    // Create session (invalidates previous sessions for single login)
    await this.createSession((user._id as any).toString(), sessionId, device, browser, ipAddress);

    // Generate tokens
    const tokens = await this.generateTokens(user);

    return {
      user,
      sessionId,
      ...tokens,
    };
  }

  /**
   * Find user by ID
   */
  async findById(id: string): Promise<UserDocument> {
    const user = await this.userModel.findById(id).exec();
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return user;
  }

  /**
   * Find user by email
   */
  async findByEmail(email: string): Promise<UserDocument | null> {
    return this.userModel.findOne({ email }).exec();
  }

  /**
   * Update user profile and preferences
   */
  async updateUser(
    id: string,
    updateUserDto: UpdateUserDto,
  ): Promise<UserDocument> {
    const user = await this.findById(id);

    // Update fields
    if (updateUserDto.profile) {
      user.profile = { ...user.profile, ...updateUserDto.profile };
    }

    if (updateUserDto.preferences) {
      // Map the DTO preferences to the schema structure
      if (updateUserDto.preferences.aiResponseSpeed) {
        user.preferences.aiSettings = {
          ...user.preferences.aiSettings,
          responseStyle:
            updateUserDto.preferences.aiResponseSpeed === 'fast'
              ? 'concise'
              : updateUserDto.preferences.aiResponseSpeed === 'thorough'
                ? 'detailed'
                : 'conversational',
        };
      }

      if (updateUserDto.preferences.aiPersonality) {
        user.preferences.aiSettings = {
          ...user.preferences.aiSettings,
          responseStyle:
            updateUserDto.preferences.aiPersonality === 'concise'
              ? 'concise'
              : updateUserDto.preferences.aiPersonality === 'professional'
                ? 'detailed'
                : 'conversational',
        };
      }

      if (updateUserDto.preferences.autoSaveConversations !== undefined) {
        user.preferences.privacy = {
          ...user.preferences.privacy,
          storeConversations: updateUserDto.preferences.autoSaveConversations,
        };
      }
    }

    if (updateUserDto.subscriptionTier) {
      user.subscription.plan = updateUserDto.subscriptionTier as
        | 'free'
        | 'pro'
        | 'enterprise';
    }

    await user.save();
    return user;
  }

  /**
   * Update onboarding progress
   */
  async updateOnboarding(
    id: string,
    step: string,
    isCompleted: boolean = false,
  ): Promise<UserDocument> {
    const user = await this.findById(id);

    user.onboarding.currentStep = step;

    if (isCompleted) {
      user.onboarding.completed = true;
      user.onboarding.completedAt = new Date();
    }

    return user.save();
  }

  /**
   * Update subscription
   */
  async updateSubscription(
    id: string,
    tier: SubscriptionTier,
    dodoCustomerId?: string,
    dodoSubscriptionId?: string,
  ): Promise<UserDocument> {
    const user = await this.findById(id);

    user.subscription.plan = tier as 'free' | 'pro' | 'enterprise';

    if (dodoCustomerId) {
      user.subscription.dodoCustomerId = dodoCustomerId;
    }

    if (dodoSubscriptionId) {
      user.subscription.dodoSubscriptionId = dodoSubscriptionId;
    }

    return user.save();
  }

  /**
   * Track meeting usage
   */
  async trackMeetingUsage(id: string, minutesUsed: number): Promise<void> {
    const user = await this.findById(id);

    // Initialize usage tracking if needed
    if (!user.usage) {
      user.usage = {
        meetingsThisMonth: 0,
        minutesThisMonth: 0,
        totalMeetings: 0,
        totalMinutes: 0,
        lastResetDate: new Date(),
      };
    }

    // Check if we need to reset monthly counters
    const now = new Date();
    const lastReset = user.usage.lastResetDate || new Date();
    const isNewMonth =
      now.getMonth() !== lastReset.getMonth() ||
      now.getFullYear() !== lastReset.getFullYear();

    if (isNewMonth) {
      user.usage.meetingsThisMonth = 0;
      user.usage.minutesThisMonth = 0;
      user.usage.lastResetDate = now;
    }

    // Update usage
    user.usage.totalMinutes = (user.usage.totalMinutes || 0) + minutesUsed;
    user.usage.minutesThisMonth =
      (user.usage.minutesThisMonth || 0) + minutesUsed;

    await user.save();
  }

  /**
   * Increment meeting count
   */
  async incrementMeetingCount(id: string): Promise<void> {
    const user = await this.findById(id);

    if (!user.usage) {
      user.usage = {
        meetingsThisMonth: 0,
        minutesThisMonth: 0,
        totalMeetings: 0,
        totalMinutes: 0,
        lastResetDate: new Date(),
      };
    }

    user.usage.totalMeetings = (user.usage.totalMeetings || 0) + 1;
    user.usage.meetingsThisMonth = (user.usage.meetingsThisMonth || 0) + 1;
    await user.save();
  }

  /**
   * Get user statistics
   */
  async getUserStats(id: string): Promise<UserStats> {
    const user = await this.findById(id);

    const accountAge = Math.floor(
      (Date.now() - (user as any).createdAt.getTime()) / (1000 * 60 * 60 * 24),
    );

    return {
      totalMeetings: user.usage?.totalMeetings || 0,
      totalMinutes: user.usage?.totalMinutes || 0,
      meetingsThisMonth: user.usage?.meetingsThisMonth || 0,
      subscriptionStatus: user.subscription?.plan || 'free',
      accountAge,
    };
  }

  /**
   * Check if user has reached usage limits
   */
  async checkUsageLimits(id: string): Promise<{
    canUseMeeting: boolean;
    remainingMinutes: number;
    resetDate: Date;
  }> {
    const user = await this.findById(id);

    // Define limits based on subscription plan
    const limits = {
      free: 60, // 60 minutes per month
      pro: 600, // 600 minutes per month (10 hours)
      enterprise: -1, // Unlimited
    };

    const plan = user.subscription?.plan || 'free';
    const limit = limits[plan];
    const used = user.usage?.minutesThisMonth || 0;

    if (limit === -1) {
      return {
        canUseMeeting: true,
        remainingMinutes: -1,
        resetDate: new Date(
          new Date().getFullYear(),
          new Date().getMonth() + 1,
          1,
        ),
      };
    }

    return {
      canUseMeeting: used < limit,
      remainingMinutes: Math.max(0, limit - used),
      resetDate: new Date(
        new Date().getFullYear(),
        new Date().getMonth() + 1,
        1,
      ),
    };
  }

  /**
   * Update API keys (encrypted)
   */
  async updateApiKeys(
    id: string,
    openaiApiKey?: string,
    geminiApiKey?: string,
  ): Promise<UserDocument> {
    const user = await this.findById(id);

    if (openaiApiKey) {
      // In production, encrypt the API key before storing
      user.apiKeys.openaiApiKey = openaiApiKey;
    }

    if (geminiApiKey) {
      // In production, encrypt the API key before storing
      user.apiKeys.geminiApiKey = geminiApiKey;
    }

    return user.save();
  }

  /**
   * Delete user account
   */
  async deleteUser(id: string): Promise<void> {
    const user = await this.findById(id);
    await user.deleteOne();
  }

  /**
   * Generate JWT tokens
   */
  private async generateTokens(user: UserDocument): Promise<{
    accessToken: string;
    refreshToken: string;
  }> {
    const payload = {
      sub: user._id,
      email: user.email,
      subscriptionPlan: user.subscription?.plan || 'free',
    };

    // Use the default configuration from the module
    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(payload),
      this.jwtService.signAsync(payload),
    ]);

    return { accessToken, refreshToken };
  }

  /**
   * Refresh access token
   */
  async refreshToken(refreshToken: string): Promise<{ accessToken: string }> {
    try {
      const payload = await this.jwtService.verifyAsync(refreshToken);
      const user = await this.findById(payload.sub);

      const newPayload = {
        sub: user._id,
        email: user.email,
        subscriptionPlan: user.subscription?.plan || 'free',
      };

      // Use the default configuration from the module
      const accessToken = await this.jwtService.signAsync(newPayload);

      return { accessToken };
    } catch (error) {
      throw new UnauthorizedException('Invalid refresh token');
    }
  }

  /**
   * Get user system prompt settings
   */
  async getSystemPrompt(id: string): Promise<{
    preset: string;
    customPrompt: string;
    isActive: boolean;
  }> {
    const user = await this.findById(id);
   
    
    const result = {
      preset: user.systemPrompt?.preset || 'school',
      customPrompt: user.systemPrompt?.customPrompt || '',
      isActive: user.systemPrompt?.isActive ?? true,
    };
    
    console.log('Returning systemPrompt:', result);
    return result;
  }

  /**
   * Update user system prompt settings
   */
  async updateSystemPrompt(
    id: string,
    updateSystemPromptDto: any,
  ): Promise<UserDocument> {
    const user = await this.findById(id);

    // Ensure systemPrompt object exists with default values
    if (!user.systemPrompt) {
      user.systemPrompt = {
        preset: 'school',
        customPrompt: '',
        isActive: true
      };
    }

    if (updateSystemPromptDto.preset) {
      user.systemPrompt.preset = updateSystemPromptDto.preset;
    }

    if (updateSystemPromptDto.customPrompt !== undefined) {
      user.systemPrompt.customPrompt = updateSystemPromptDto.customPrompt;
    }

    if (updateSystemPromptDto.isActive !== undefined) {
      user.systemPrompt.isActive = updateSystemPromptDto.isActive;
    }

    // Mark the systemPrompt field as modified for Mongoose
    user.markModified('systemPrompt');
    
    await user.save();
    console.log('Updated systemPrompt:', user.systemPrompt);
    return user;
  }

  /**
   * Update user preferences
   */
  async updatePreferences(
    id: string,
    updatePreferencesDto: any,
  ): Promise<UserDocument> {
    const user = await this.findById(id);

    if (updatePreferencesDto.theme) {
      user.preferences.theme = updatePreferencesDto.theme;
    }

    if (updatePreferencesDto.language) {
      user.preferences.language = updatePreferencesDto.language;
    }

    if (updatePreferencesDto.timezone) {
      user.preferences.timezone = updatePreferencesDto.timezone;
    }

    return user.save();
  }

  /**
   * Change user password
   */
  async changePassword(
    userId: string,
    currentPassword: string,
    newPassword: string,
  ): Promise<void> {
    // Find user
    const user = await this.findById(userId);

    // Verify current password
    const isCurrentPasswordValid = await bcrypt.compare(
      currentPassword,
      user.passwordHash,
    );
    if (!isCurrentPasswordValid) {
      throw new UnauthorizedException('Current password is incorrect');
    }

    // Hash new password
    const saltRounds = 12;
    const hashedNewPassword = await bcrypt.hash(newPassword, saltRounds);

    // Update password
    user.passwordHash = hashedNewPassword;
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;

    await user.save();
  }

  /**
   * Create new session and invalidate previous ones (single login enforcement)
   */
  async createSession(
    userId: string,
    sessionId: string,
    device: string,
    browser: string,
    ipAddress: string,
  ): Promise<void> {
    const user = await this.findById(userId);

    // Invalidate all previous sessions for single login enforcement
    user.activeSessions = user.activeSessions.map(session => ({
      ...session,
      isActive: false
    }));

    // Add new session
    user.activeSessions.push({
      sessionId,
      device,
      browser,
      ipAddress,
      lastActivity: new Date(),
      isActive: true
    });

    user.currentSessionId = sessionId;
    user.lastActiveAt = new Date();

    await user.save();
  }

  /**
   * Validate if session is active
   */
  async validateSession(userId: string, sessionId: string): Promise<boolean> {
    const user = await this.findById(userId);
    
    const activeSession = user.activeSessions.find(
      session => session.sessionId === sessionId && session.isActive
    );

    if (activeSession) {
      // Update last activity
      activeSession.lastActivity = new Date();
      user.lastActiveAt = new Date();
      await user.save();
      return true;
    }

    return false;
  }

  /**
   * Terminate session
   */
  async terminateSession(userId: string, sessionId: string): Promise<void> {
    const user = await this.findById(userId);
    
    const sessionIndex = user.activeSessions.findIndex(
      session => session.sessionId === sessionId
    );

    if (sessionIndex !== -1) {
      user.activeSessions[sessionIndex].isActive = false;
      
      if (user.currentSessionId === sessionId) {
        user.currentSessionId = undefined;
      }
      
      await user.save();
    }
  }

  /**
   * Get active sessions
   */
  async getActiveSessions(userId: string) {
    const user = await this.findById(userId);
    return user.activeSessions.filter(session => session.isActive);
  }

  /**
   * Send email verification
   */
  async sendVerificationEmail(email: string): Promise<{ message: string; emailSent: boolean }> {
    const user = await this.userModel.findOne({ email }).exec();
    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (user.isEmailVerified) {
      throw new BadRequestException('Email is already verified');
    }

    // Generate new verification token
    const emailVerificationToken = randomBytes(32).toString('hex');
    user.emailVerificationToken = emailVerificationToken;
    await user.save();

    // Send verification email
    const emailSent = await this.emailService.sendVerificationEmail(
      email,
      emailVerificationToken,
      user.profile?.firstName
    );

    return {
      message: 'Verification email sent successfully',
      emailSent,
    };
  }

  /**
   * Verify email with token
   */
  async verifyEmail(token: string): Promise<{ message: string; user: UserDocument }> {
    const user = await this.userModel.findOne({ emailVerificationToken: token }).exec();
    if (!user) {
      throw new BadRequestException('Invalid or expired verification token');
    }

    if (user.isEmailVerified) {
      throw new BadRequestException('Email is already verified');
    }

    // Mark email as verified
    user.isEmailVerified = true;
    user.emailVerificationToken = undefined;
    user.onboarding.currentStep = 'welcome';
    await user.save();

    // Send welcome email
    await this.emailService.sendWelcomeEmail(
      user.email,
      user.profile?.firstName
    );

    return {
      message: 'Email verified successfully',
      user,
    };
  }

  /**
   * Send password reset email
   */
  async sendPasswordResetEmail(email: string): Promise<{ message: string; emailSent: boolean }> {
    const user = await this.userModel.findOne({ email }).exec();
    if (!user) {
      // Don't reveal if email exists for security
      return {
        message: 'If an account with that email exists, a password reset link has been sent',
        emailSent: false,
      };
    }

    // Generate password reset token (expires in 1 hour)
    const passwordResetToken = randomBytes(32).toString('hex');
    const passwordResetExpires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

    user.passwordResetToken = passwordResetToken;
    user.passwordResetExpires = passwordResetExpires;
    await user.save();

    // Send password reset email
    const emailSent = await this.emailService.sendPasswordResetEmail(
      email,
      passwordResetToken,
      user.profile?.firstName
    );

    return {
      message: 'If an account with that email exists, a password reset link has been sent',
      emailSent,
    };
  }

  /**
   * Reset password with token
   */
  async resetPassword(token: string, newPassword: string): Promise<{ message: string }> {
    const user = await this.userModel.findOne({
      passwordResetToken: token,
      passwordResetExpires: { $gt: new Date() }, // Token not expired
    }).exec();

    if (!user) {
      throw new BadRequestException('Invalid or expired password reset token');
    }

    // Hash new password
    const saltRounds = 12;
    const hashedPassword = await bcrypt.hash(newPassword, saltRounds);

    // Update password and clear reset token
    user.passwordHash = hashedPassword;
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;
    await user.save();

    return {
      message: 'Password reset successfully',
    };
  }

  /**
   * Resend verification email
   */
  async resendVerificationEmail(email: string): Promise<{ message: string; emailSent: boolean }> {
    return this.sendVerificationEmail(email);
  }
}
