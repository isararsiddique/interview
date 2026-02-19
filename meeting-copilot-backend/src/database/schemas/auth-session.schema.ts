import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type AuthSessionDocument = AuthSession & Document;

@Schema({ timestamps: true })
export class AuthSession {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true, index: true })
  userId: Types.ObjectId;

  @Prop({ required: true, unique: true })
  sessionToken: string;

  @Prop({ required: true })
  tokenHash: string;

  @Prop({ type: Object })
  deviceInfo: {
    deviceId?: string;
    deviceName?: string;
    platform?: string;
    browser?: string;
    ipAddress?: string;
    userAgent?: string;
  };

  @Prop({ default: true })
  isActive: boolean;

  @Prop()
  lastActivityAt: Date;

  @Prop()
  expiresAt: Date;

  @Prop()
  invalidatedAt?: Date;

  @Prop()
  invalidatedReason?: string;
}

export const AuthSessionSchema = SchemaFactory.createForClass(AuthSession);

AuthSessionSchema.index({ userId: 1, isActive: 1 });
AuthSessionSchema.index({ sessionToken: 1 }, { unique: true });
AuthSessionSchema.index({ tokenHash: 1 });
AuthSessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

