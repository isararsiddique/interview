import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { UserController } from './user.controller';
import { UserService } from './user.service';
import { User, UserSchema } from '../../database/schemas/user.schema';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { EmailService } from '../../shared/services/email.service';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: User.name, schema: UserSchema }]),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => {
        const secret = configService.get<string>('app.jwt.secret');
        const expiresIn = configService.get<string>('app.jwt.expiresIn') || '24h';
        
        console.log('🔑 User Module JWT Configuration:');
        console.log('  Secret exists:', secret);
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
  ],
  controllers: [UserController],
  providers: [UserService, JwtAuthGuard, EmailService],
  exports: [UserService, JwtAuthGuard],
})
export class UserModule {}
