import { Controller, Post, Body, UnauthorizedException, Req, UseGuards, HttpCode, HttpStatus, Get, Delete, Param } from '@nestjs/common';
import { Request } from 'express';
import { AuthService, DeviceInfo } from './auth.service';
import { LoginUserDto } from '../user/dto/login-user.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  async login(@Body() loginDto: LoginUserDto & { deviceInfo?: DeviceInfo }, @Req() req: Request) {
    const user = await this.authService.validateUser(
      loginDto.email,
      loginDto.password,
    );
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const deviceInfo: DeviceInfo = {
      ...loginDto.deviceInfo,
      ipAddress: req.ip || req.headers['x-forwarded-for']?.toString() || req.socket.remoteAddress,
      userAgent: req.headers['user-agent'],
    };

    const tokens = await this.authService.generateTokens(user, deviceInfo);

    return {
      user: {
        id: (user._id as any).toString(),
        email: user.email,
        profile: user.profile,
        preferences: user.preferences,
        subscription: user.subscription,
      },
      ...tokens,
    };
  }

  @Post('validate-token')
  async validateToken(@Body() body: { token: string }) {
    try {
      // Verify the token using the JWT service
      const payload = await this.authService.verifyToken(body.token);
      
      // Get the user from the database
      const user = await this.authService.validateUserById(payload.sub);
      
      if (!user) {
        throw new UnauthorizedException('User not found');
      }

      // Return user data and the same token (or generate a new one)
      return {
        user: {
          id: (user._id as any).toString(),
          email: user.email,
          profile: user.profile,
          preferences: user.preferences,
          subscription: user.subscription,
        },
        token: body.token, // Return the same token since it's valid
      };
    } catch (error) {
      throw new UnauthorizedException('Invalid token');
    }
  }

  @Post('refresh')
  async refresh(@Body() body: { refreshToken: string }) {
    const result = await this.authService.refreshAccessToken(body.refreshToken);
    return result;
  }

  @Post('logout')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async logout(@Req() req: any) {
    if (req.user?.sessionToken) {
      console.log('Logging out user:', req.user.sessionToken);
      await this.authService.logout(req.user.sessionToken);
    }
    return { message: 'Logged out successfully' };
  }

  @Post('logout-all')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async logoutAll(@Req() req: any) {
    await this.authService.invalidateAllUserSessions(req.user.userId, 'User logged out from all devices');
    return { message: 'Logged out from all devices successfully' };
  }

  @Get('sessions')
  @UseGuards(JwtAuthGuard)
  async getActiveSessions(@Req() req: any) {
    const sessions = await this.authService.getActiveUserSessions(req.user.userId);
    return {
      sessions: sessions.map(session => ({
        id: (session._id as any).toString(),
        deviceInfo: session.deviceInfo,
        lastActivityAt: session.lastActivityAt,
        createdAt: (session as any).createdAt,
        expiresAt: session.expiresAt,
        isCurrent: session.sessionToken === req.user.sessionToken,
      })),
    };
  }

  @Delete('sessions/:sessionId')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async terminateSession(@Req() req: any, @Param('sessionId') sessionId: string) {
    await this.authService.invalidateSessionById(req.user.userId, sessionId);
    return { message: 'Session terminated successfully' };
  }
} 