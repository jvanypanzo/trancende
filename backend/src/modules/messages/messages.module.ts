import { Module } from '@nestjs/common';
import { DatabaseModule } from '../database/database.module';
import { AuthModule } from '../auth/auth.module';
import { MessagesService } from './messages.service';
import { MessagesResolver } from './messages.resolver';
import { JwtAuthGuard } from '@common/guards/jwt-auth.guard';

@Module({
  imports: [DatabaseModule, AuthModule],
  providers: [MessagesService, MessagesResolver, JwtAuthGuard],
  exports: [MessagesService],
})
export class MessagesModule {}
