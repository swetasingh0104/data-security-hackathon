import { Module } from '@nestjs/common';
import { MaskService } from './mask.service';
import { MaskController } from './mask.controller';
import { FileWatcherService } from './file-watcher.service';

@Module({
  controllers: [MaskController],
  providers: [MaskService, FileWatcherService],
})
export class MaskModule {}
