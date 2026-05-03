import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { Message } from './entities/message.entity';
import { CreateMessageDto } from './dto/create-message.dto';

@Injectable()
export class MessagesService {
  constructor(private databaseService: DatabaseService) {}

  private mapToMessage(row: any): Message {
    return {
      id: row.id,
      roomId: row.conversation_id,
      userId: row.sender_id,
      content: row.text,
      createdAt: row.created_at || new Date(),
      updatedAt: row.updated_at || new Date(),
    };
  }

  async create(roomId: string, userId: string, createMessageDto: CreateMessageDto): Promise<Message> {
    const data = await this.databaseService.insert('messages', {
      conversation_id: roomId,
      sender_id: userId,
      text: createMessageDto.content,
    });
    return this.mapToMessage(data);
  }

  async findByRoom(roomId: string, limit: number = 50, offset: number = 0): Promise<Message[]> {
    const data = await this.databaseService.query('messages', {
      where: { conversation_id: roomId },
    });
    // Sort manually by created_at since DatabaseService query doesn't natively support orderBy
    return data
      .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime())
      .map(row => this.mapToMessage(row));
  }

  async findOne(id: string): Promise<Message> {
    const data = await this.databaseService.queryOne('messages', id);
    if (!data) return null as any;
    return this.mapToMessage(data);
  }

  async update(id: string, updateMessageDto: CreateMessageDto): Promise<Message> {
    return this.findOne(id);
  }

  async delete(id: string): Promise<boolean> {
    return this.databaseService.delete('messages', id);
  }
}
