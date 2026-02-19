import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { DownloadsController } from './downloads.controller';
import { DownloadsService } from './downloads.service';
import {
  DownloadEvent,
  DownloadEventSchema,
} from '../../database/schemas/download-event.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: DownloadEvent.name, schema: DownloadEventSchema },
    ]),
  ],
  controllers: [DownloadsController],
  providers: [DownloadsService],
  exports: [DownloadsService],
})
export class DownloadsModule {} 