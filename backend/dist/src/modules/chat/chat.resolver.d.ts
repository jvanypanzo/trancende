import { ChatService } from './chat.service';
import { ChatRoom } from './entities/chat-room.entity';
import { CreateChatRoomDto } from './dto/create-chat-room.dto';
import { User } from '@common/types';
export declare class ChatResolver {
    private chatService;
    constructor(chatService: ChatService);
    chatRooms(user: User): Promise<ChatRoom[]>;
    chatRoom(id: string): Promise<ChatRoom>;
    createChatRoom(createChatRoomDto: CreateChatRoomDto, user: User): Promise<ChatRoom>;
    updateChatRoom(id: string, updateChatRoomDto: CreateChatRoomDto): Promise<ChatRoom>;
    deleteChatRoom(id: string): Promise<boolean>;
    addParticipantToRoom(roomId: string, userId: string): Promise<ChatRoom>;
    removeParticipantFromRoom(roomId: string, userId: string): Promise<ChatRoom>;
}
