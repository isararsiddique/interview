import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type DownloadEventDocument = DownloadEvent & Document;

@Schema({ timestamps: true, collection: 'download_events' })
export class DownloadEvent {
  @Prop({ required: true, index: true })
  platform: string;

  @Prop({ required: true, index: true })
  fileName: string;

  @Prop({ required: true, index: true })
  source: string;

  @Prop({ type: String, enum: ['trigger', 'served'], default: 'served', index: true })
  eventType: 'trigger' | 'served';

  @Prop()
  version?: string;

  @Prop()
  arch?: string;

  @Prop()
  url?: string;

  @Prop()
  ip?: string;

  @Prop({ type: Types.ObjectId, ref: 'User' })
  userId?: Types.ObjectId;

  @Prop({ type: Object, default: {} })
  metadata?: Record<string, any>;
}

export const DownloadEventSchema = SchemaFactory.createForClass(DownloadEvent);

DownloadEventSchema.index({ createdAt: -1 });
DownloadEventSchema.index({ platform: 1, fileName: 1, eventType: 1 });
DownloadEventSchema.index({ source: 1, eventType: 1, createdAt: -1 });
DownloadEventSchema.index({ platform: 1, source: 1, eventType: 1 });

