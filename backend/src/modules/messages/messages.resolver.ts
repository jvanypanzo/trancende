import { Resolver, Query, Mutation, Args } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { MessagesService } from './messages.service';
import { Message } from './entities/message.entity';
import { CreateMessageDto } from './dto/create-message.dto';
import { CurrentUser } from '@common/decorators/current-user.decorator';
import { User } from '@common/types';
import { JwtAuthGuard } from '@common/guards/jwt-auth.guard';

@Resolver(() => Message)
@UseGuards(JwtAuthGuard)
export class MessagesResolver {
  constructor(private messagesService: MessagesService) {}

  @Query(() => [Message])
  async messagesByRoom(
    @Args('roomId') roomId: string,
    @Args('limit', { nullable: true }) limit: number = 50,
    @Args('offset', { nullable: true }) offset: number = 0,
  ): Promise<Message[]> {
    return this.messagesService.findByRoom(roomId, limit, offset);
  }

  @Query(() => Message, { nullable: true })
  async message(@Args('id') id: string): Promise<Message> {
    return this.messagesService.findOne(id);
  }

  @Mutation(() => Message)
  async sendMessage(
    @Args('roomId') roomId: string,
    @Args('createMessageDto') createMessageDto: CreateMessageDto,
    @CurrentUser() user: User,
  ): Promise<Message> {
    return this.messagesService.create(roomId, user.id, createMessageDto);
  }

  @Mutation(() => Message)
  async updateMessage(
    @Args('id') id: string,
    @Args('updateMessageDto') updateMessageDto: CreateMessageDto,
  ): Promise<Message> {
    return this.messagesService.update(id, updateMessageDto);
  }

  @Mutation(() => Boolean)
  async deleteMessage(@Args('id') id: string): Promise<boolean> {
    return this.messagesService.delete(id);
  }
}
