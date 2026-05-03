import { DatabaseService } from '../database/database.service';
import { ChatRoom } from './entities/chat-room.entity';
import { CreateChatRoomDto } from './dto/create-chat-room.dto';
export declare class ChatService {
    private databaseService;
    constructor(databaseService: DatabaseService);
    private mapToChatRoom;
    createRoom(userId: string, createChatRoomDto: CreateChatRoomDto): Promise<ChatRoom>;
    findAllRooms(userId: string): Promise<ChatRoom[]>;
    findRoomById(id: string): Promise<ChatRoom>;
    updateRoom(id: string, updateChatRoomDto: CreateChatRoomDto): Promise<ChatRoom>;
    deleteRoom(id: string): Promise<boolean>;
    addParticipant(roomId: string, userId: string): Promise<ChatRoom>;
    removeParticipant(roomId: string, userId: string): Promise<ChatRoom>;
}
