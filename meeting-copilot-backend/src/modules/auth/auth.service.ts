import { Injectable, UnauthorizedException, NotFoundException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';
import { User, UserDocument } from '../../database/schemas/user.schema';
import { AuthSession, AuthSessionDocument } from '../../database/schemas/auth-session.schema';

export interface JwtPayload {
  sub: string;
  email: string;
  sessionToken?: string;
  iat?: number;
  exp?: number;
}

export interface DeviceInfo {
  deviceId?: string;
  deviceName?: string;
  platform?: string;
  browser?: string;
  ipAddress?: string;
  userAgent?: string;
}

@Injectable()
export class AuthService {
  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    @InjectModel(AuthSession.name) private authSessionModel: Model<AuthSessionDocument>,
    private jwtService: JwtService,
  ) {}

  async validateUser(
    email: string,
    password: string,
  ): Promise<UserDocument | null> {
    const user = await this.userModel.findOne({ email }).exec();
    if (user && (await bcrypt.compare(password, user.passwordHash))) {
      return user;
    }
    return null;
  }

  async validateUserById(userId: string): Promise<UserDocument | null> {
    try {
      const user = await this.userModel.findById(userId).exec();
      return user;
    } catch (error) {
      return null;
    }
  }

  async generateTokens(user: UserDocument, deviceInfo?: DeviceInfo): Promise<{
    accessToken: string;
    refreshToken: string;
  }> {
    await this.invalidateAllUserSessions((user._id as any).toString(), 'New login from another device');

    const sessionToken = this.generateSessionToken();
    const tokenHash = this.hashToken(sessionToken);

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 30);

    const session = new this.authSessionModel({
      userId: new Types.ObjectId((user._id as any).toString()),
      sessionToken,
      tokenHash,
      deviceInfo,
      isActive: true,
      lastActivityAt: new Date(),
      expiresAt,
    });

    await session.save();

    const payload: JwtPayload = {
      sub: (user._id as any).toString(),
      email: user.email,
      sessionToken,
    };

    const accessToken = this.jwtService.sign(payload);
    const refreshToken = this.jwtService.sign(payload, { expiresIn: '30d' });

    return {
      accessToken,
      refreshToken,
    };
  }

  async refreshAccessToken(
    refreshToken: string,
  ): Promise<{ accessToken: string }> {
    try {
      const payload = this.jwtService.verify(refreshToken);
      const user = await this.validateUserById(payload.sub);

      if (!user) {
        throw new UnauthorizedException('User not found');
      }

      const newPayload: JwtPayload = {
        sub: (user._id as any).toString(),
        email: user.email,
      };

      const accessToken = this.jwtService.sign(newPayload);

      return { accessToken };
    } catch (error) {
      throw new UnauthorizedException('Invalid refresh token');
    }
  }

  async verifyToken(token: string): Promise<JwtPayload> {
    try {
      const payload = this.jwtService.verify(token);
      
      if (payload.sessionToken) {
        const session = await this.validateSession(payload.sessionToken);
        if (!session) {
          throw new UnauthorizedException('Session expired or invalidated');
        }
      }
      
      return payload;
    } catch (error) {
      throw new UnauthorizedException('Invalid token');
    }
  }

  async validateSession(sessionToken: string): Promise<AuthSessionDocument | null> {
    const tokenHash = this.hashToken(sessionToken);
    const session = await this.authSessionModel.findOne({
      tokenHash,
      isActive: true,
    }).exec();

    if (!session) {
      return null;
    }

    if (session.expiresAt && session.expiresAt < new Date()) {
      await this.invalidateSession(sessionToken, 'Session expired');
      return null;
    }

    session.lastActivityAt = new Date();
    await session.save();

    return session;
  }

  async invalidateSession(sessionToken: string, reason?: string): Promise<void> {
    const tokenHash = this.hashToken(sessionToken);
    await this.authSessionModel.updateOne(
      { tokenHash },
      {
        $set: {
          isActive: false,
          invalidatedAt: new Date(),
          invalidatedReason: reason || 'Logged out',
        },
      },
    ).exec();
  }

  async invalidateAllUserSessions(userId: string, reason?: string): Promise<void> {
    await this.authSessionModel.updateMany(
      {
        userId: new Types.ObjectId(userId),
        isActive: true,
      },
      {
        $set: {
          isActive: false,
          invalidatedAt: new Date(),
          invalidatedReason: reason || 'New login',
        },
      },
    ).exec();
  }

  async getActiveUserSessions(userId: string): Promise<AuthSessionDocument[]> {
    return this.authSessionModel.find({
      userId: new Types.ObjectId(userId),
      isActive: true,
    }).sort({ createdAt: -1 }).exec();
  }

  async logout(sessionToken: string): Promise<void> {
    await this.invalidateSession(sessionToken, 'User logged out');
  }

  async invalidateSessionById(userId: string, sessionId: string): Promise<void> {
    const session = await this.authSessionModel.findOne({
      _id: new Types.ObjectId(sessionId),
      userId: new Types.ObjectId(userId),
      isActive: true,
    }).exec();

    if (!session) {
      throw new NotFoundException('Session not found');
    }

    session.set('isActive', false);
    session.set('invalidatedAt', new Date());
    session.set('invalidatedReason', 'User terminated session');
    await session.save();
  }

  private generateSessionToken(): string {
    return crypto.randomBytes(32).toString('hex');
  }

  private hashToken(token: string): string {
    return crypto.createHash('sha256').update(token).digest('hex');
  }
}
