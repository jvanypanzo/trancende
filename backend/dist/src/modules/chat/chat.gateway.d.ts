import { OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { ChatService } from './chat.service';
export declare class ChatGateway implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect {
    private chatService;
    server: Server;
    private logger;
    constructor(chatService: ChatService);
    afterInit(server: Server): void;
    handleConnection(client: Socket): void;
    handleDisconnect(client: Socket): void;
    handleJoinRoom(client: Socket, data: {
        roomId: string;
        userId: string;
    }): void;
    handleLeaveRoom(client: Socket, data: {
        roomId: string;
        userId: string;
    }): void;
    handleSendMessage(client: Socket, data: {
        roomId: string;
        message: string;
        userId: string;
    }): void;
}
