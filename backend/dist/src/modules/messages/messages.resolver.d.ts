import { MessagesService } from './messages.service';
import { Message } from './entities/message.entity';
import { CreateMessageDto } from './dto/create-message.dto';
import { User } from '@common/types';
export declare class MessagesResolver {
    private messagesService;
    constructor(messagesService: MessagesService);
    messagesByRoom(roomId: string, limit?: number, offset?: number): Promise<Message[]>;
    message(id: string): Promise<Message>;
    sendMessage(roomId: string, createMessageDto: CreateMessageDto, user: User): Promise<Message>;
    updateMessage(id: string, updateMessageDto: CreateMessageDto): Promise<Message>;
    deleteMessage(id: string): Promise<boolean>;
}
