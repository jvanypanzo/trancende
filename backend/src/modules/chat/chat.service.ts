import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { ChatRoom } from './entities/chat-room.entity';
import { CreateChatRoomDto } from './dto/create-chat-room.dto';

@Injectable()
export class ChatService {
  constructor(private databaseService: DatabaseService) { }

  private mapToChatRoom(row: any): ChatRoom {
    return {
      id: row.id,
      name: 'Conversation',
      participantIds: [row.user1_id, row.user2_id],
      createdAt: row.created_at || new Date(),
      updatedAt: row.updated_at || new Date(),
    };
  }

  async createRoom(userId: string, createChatRoomDto: CreateChatRoomDto): Promise<ChatRoom> {
    const existingAsUser1 = await this.databaseService.query('conversations', { where: { user1_id: userId } });
    const existingAsUser2 = await this.databaseService.query('conversations', { where: { user2_id: userId } });
    const all = [...existingAsUser1, ...existingAsUser2];
    const existing = all.find((r: any) =>
      (r.user1_id === userId && r.user2_id === createChatRoomDto.targetUserId) ||
      (r.user2_id === userId && r.user1_id === createChatRoomDto.targetUserId)
    );

    if (existing) {
      return this.mapToChatRoom(existing);
    }

    try {
      const data = await this.databaseService.insert('conversations', {
        user1_id: userId,
        user2_id: createChatRoomDto.targetUserId,
      });
      return this.mapToChatRoom(data);
    } catch (error) {
      // If duplicate key error, fetch it instead
      const eAsUser1 = await this.databaseService.query('conversations', { where: { user1_id: userId } });
      const eAsUser2 = await this.databaseService.query('conversations', { where: { user2_id: userId } });
      const newAll = [...eAsUser1, ...eAsUser2];
      const newlyCreated = newAll.find((r: any) =>
        (r.user1_id === userId && r.user2_id === createChatRoomDto.targetUserId) ||
        (r.user2_id === userId && r.user1_id === createChatRoomDto.targetUserId)
      );
      if (newlyCreated) {
        return this.mapToChatRoom(newlyCreated);
      }
      throw error;
    }
  }

  async findAllRooms(userId: string): Promise<ChatRoom[]> {
    const asUser1 = await this.databaseService.query('conversations', { where: { user1_id: userId } });
    const asUser2 = await this.databaseService.query('conversations', { where: { user2_id: userId } });
    return [...asUser1, ...asUser2].map(row => this.mapToChatRoom(row));
  }

  async findRoomById(id: string): Promise<ChatRoom> {
    const data = await this.databaseService.queryOne('conversations', id);
    if (!data) return null as any;
    return this.mapToChatRoom(data);
  }

  async updateRoom(id: string, updateChatRoomDto: CreateChatRoomDto): Promise<ChatRoom> {
    return this.findRoomById(id);
  }

  async deleteRoom(id: string): Promise<boolean> {
    return this.databaseService.delete('conversations', id);
  }

  async addParticipant(roomId: string, userId: string): Promise<ChatRoom> {
    return this.findRoomById(roomId);
  }

  async removeParticipant(roomId: string, userId: string): Promise<ChatRoom> {
    return this.findRoomById(roomId);
  }
}
