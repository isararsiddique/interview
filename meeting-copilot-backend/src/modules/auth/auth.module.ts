import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';

import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { JwtStrategy } from './strategies/jwt.strategy';
import { LocalStrategy } from './strategies/local.strategy';
import { User, UserSchema } from '../../database/schemas/user.schema';
import { AuthSession, AuthSessionSchema } from '../../database/schemas/auth-session.schema';

@Module({
  imports: [
    ConfigModule,
    PassportModule.register({ defaultStrategy: 'jwt' }),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => {
        const secret = configService.get<string>('app.jwt.secret');
        const expiresIn = configService.get<string>('app.jwt.expiresIn') || '24h';
        
        console.log('🔑 Auth Module JWT Configuration:');
        console.log('  Secret exists:', !!secret);
        console.log('  Secret length:', secret ? secret.length : 0);
        console.log('  Expires in:', expiresIn);
        
        if (!secret) {
          console.error('❌ JWT secret not found in app.jwt.secret config!');
          throw new Error('JWT secret must be provided in configuration');
        }
        
        return {
          secret,
          signOptions: {
            expiresIn: expiresIn as any,
          },
        };
      },
      inject: [ConfigService],
    }),
    MongooseModule.forFeature([
      { name: User.name, schema: UserSchema },
      { name: AuthSession.name, schema: AuthSessionSchema },
    ]),
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtStrategy, LocalStrategy],
  exports: [AuthService, JwtModule],
})
export class AuthModule {}

 