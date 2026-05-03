import { DatabaseService } from '../database/database.service';
import { Message } from './entities/message.entity';
import { CreateMessageDto } from './dto/create-message.dto';
export declare class MessagesService {
    private databaseService;
    constructor(databaseService: DatabaseService);
    private mapToMessage;
    create(roomId: string, userId: string, createMessageDto: CreateMessageDto): Promise<Message>;
    findByRoom(roomId: string, limit?: number, offset?: number): Promise<Message[]>;
    findOne(id: string): Promise<Message>;
    update(id: string, updateMessageDto: CreateMessageDto): Promise<Message>;
    delete(id: string): Promise<boolean>;
}
