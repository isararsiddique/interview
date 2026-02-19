import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { AuthService, JwtPayload } from '../auth.service';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private authService: AuthService,
    configService: ConfigService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.get<string>('app.jwt.secret') || 'your-secret-key',
    });
  }

  async validate(payload: JwtPayload) {
    const user = await this.authService.validateUserById(payload.sub);
    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    if (payload.sessionToken) {
      const session = await this.authService.validateSession(payload.sessionToken);
      if (!session) {
        throw new UnauthorizedException('Session expired or invalidated. Please log in again.');
      }
    }
    
    // Return standardized user object for req.user
    return {
      userId: (user._id as any).toString(),
      _id: user._id,
      email: user.email,
      profile: user.profile,
      preferences: user.preferences,
      subscription: user.subscription,
      systemPrompt: user.systemPrompt,
      sessionToken: payload.sessionToken,
      ...user.toObject()
    };
  }
}

 