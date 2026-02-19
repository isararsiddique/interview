import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type LicenseKeyDocument = LicenseKey & Document;

export enum LicenseStatus {
  ACTIVE = 'active',
  REVOKED = 'revoked',
  SUSPENDED = 'suspended',
  EXPIRED = 'expired',
}

export enum LicenseType {
  PERSONAL = 'personal',
  TEAM = 'team',
  ENTERPRISE = 'enterprise',
}

@Schema({ _id: false, timestamps: false })
export class LicenseActivation {
  @Prop({ required: true })
  instanceId: string;

  @Prop({ required: true })
  instanceName: string;

  @Prop({ required: true })
  machineId: string;

  @Prop({ required: true, type: Date, default: Date.now })
  activatedAt: Date;

  @Prop({ type: Date })
  lastValidatedAt?: Date;

  @Prop()
  appVersion?: string;
}

const LicenseActivationSchema = SchemaFactory.createForClass(LicenseActivation);

@Schema({ timestamps: true })
export class LicenseKey {
  @Prop({ required: true, unique: true, index: true })
  key: string;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true, index: true })
  userId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Subscription' })
  subscriptionId?: Types.ObjectId;

  @Prop({
    type: String,
    enum: LicenseType,
    default: LicenseType.PERSONAL,
  })
  licenseType: LicenseType;

  @Prop({
    type: String,
    enum: LicenseStatus,
    default: LicenseStatus.ACTIVE,
    index: true,
  })
  status: LicenseStatus;

  @Prop({ type: Number, default: 1 })
  maxActivations: number;

  @Prop({ type: Number, default: 0 })
  activationCount: number;

  @Prop({ type: Date })
  expiresAt?: Date;

  @Prop({ type: Date })
  lastValidatedAt?: Date;

  @Prop({ type: [LicenseActivationSchema], default: [] })
  activations: LicenseActivation[];

  @Prop({ type: Object, default: {} })
  metadata: Record<string, any>;
}

export const LicenseKeySchema = SchemaFactory.createForClass(LicenseKey);

LicenseKeySchema.index({ key: 1 });
LicenseKeySchema.index({ userId: 1 });
LicenseKeySchema.index({ subscriptionId: 1 });
LicenseKeySchema.index({ status: 1, expiresAt: 1 });


