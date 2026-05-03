import { Resolver, Query, Mutation, Args } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { ChatService } from './chat.service';
import { ChatRoom } from './entities/chat-room.entity';
import { CreateChatRoomDto } from './dto/create-chat-room.dto';
import { CurrentUser } from '@common/decorators/current-user.decorator';
import { User } from '@common/types';
import { JwtAuthGuard } from '@common/guards/jwt-auth.guard';

@Resolver(() => ChatRoom)
@UseGuards(JwtAuthGuard)
export class ChatResolver {
  constructor(private chatService: ChatService) {}

  @Query(() => [ChatRoom])
  async chatRooms(@CurrentUser() user: User): Promise<ChatRoom[]> {
    return this.chatService.findAllRooms(user.id);
  }

  @Query(() => ChatRoom, { nullable: true })
  async chatRoom(@Args('id') id: string): Promise<ChatRoom> {
    return this.chatService.findRoomById(id);
  }

  @Mutation(() => ChatRoom)
  async createChatRoom(
    @Args('createChatRoomDto') createChatRoomDto: CreateChatRoomDto,
    @CurrentUser() user: User,
  ): Promise<ChatRoom> {
    return this.chatService.createRoom(user.id, createChatRoomDto);
  }

  @Mutation(() => ChatRoom)
  async updateChatRoom(
    @Args('id') id: string,
    @Args('updateChatRoomDto') updateChatRoomDto: CreateChatRoomDto,
  ): Promise<ChatRoom> {
    return this.chatService.updateRoom(id, updateChatRoomDto);
  }

  @Mutation(() => Boolean)
  async deleteChatRoom(@Args('id') id: string): Promise<boolean> {
    return this.chatService.deleteRoom(id);
  }

  @Mutation(() => ChatRoom)
  async addParticipantToRoom(
    @Args('roomId') roomId: string,
    @Args('userId') userId: string,
  ): Promise<ChatRoom> {
    return this.chatService.addParticipant(roomId, userId);
  }

  @Mutation(() => ChatRoom)
  async removeParticipantFromRoom(
    @Args('roomId') roomId: string,
    @Args('userId') userId: string,
  ): Promise<ChatRoom> {
    return this.chatService.removeParticipant(roomId, userId);
  }
}
