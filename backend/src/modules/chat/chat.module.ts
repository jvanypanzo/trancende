import { Module } from '@nestjs/common';
import { DatabaseModule } from '../database/database.module';
import { AuthModule } from '../auth/auth.module';
import { ChatService } from './chat.service';
import { ChatResolver } from './chat.resolver';
import { ChatGateway } from './chat.gateway';
import { JwtAuthGuard } from '@common/guards/jwt-auth.guard';

@Module({
  imports: [DatabaseModule, AuthModule],
  providers: [ChatService, ChatResolver, ChatGateway, JwtAuthGuard],
  exports: [ChatService],
})
export class ChatModule {}
