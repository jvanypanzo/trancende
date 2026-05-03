import { Module } from '@nestjs/common';
import { StorageService } from './storage.service';
import { DatabaseModule } from '../database/database.module';

@Module({
  imports: [DatabaseModule],
  providers: [StorageService],
  exports: [StorageService],
})
export class StorageModule {}
