import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayInit,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger } from '@nestjs/common';
import { ChatService } from './chat.service';

@WebSocketGateway({
  cors: {
    origin: ['http://localhost:5173', 'http://localhost:8080', 'http://localhost:3000'],
    credentials: true,
  },
})
export class ChatGateway
  implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  server: Server;

  private logger = new Logger(ChatGateway.name);

  constructor(private chatService: ChatService) {}

  afterInit(server: Server) {
    this.logger.log('WebSocket Chat Gateway initialized');
  }

  handleConnection(client: Socket) {
    this.logger.log(`Client connected: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    this.logger.log(`Client disconnected: ${client.id}`);
  }

  @SubscribeMessage('join-room')
  handleJoinRoom(client: Socket, data: { roomId: string; userId: string }) {
    client.join(data.roomId);
    this.server
      .to(data.roomId)
      .emit('user-joined', { userId: data.userId, timestamp: new Date() });
    this.logger.log(`User ${data.userId} joined room ${data.roomId}`);
  }

  @SubscribeMessage('leave-room')
  handleLeaveRoom(client: Socket, data: { roomId: string; userId: string }) {
    client.leave(data.roomId);
    this.server
      .to(data.roomId)
      .emit('user-left', { userId: data.userId, timestamp: new Date() });
    this.logger.log(`User ${data.userId} left room ${data.roomId}`);
  }

  @SubscribeMessage('send-message')
  handleSendMessage(
    client: Socket,
    data: { roomId: string; message: string; userId: string },
  ) {
    this.server.to(data.roomId).emit('receive-message', {
      roomId: data.roomId,
      userId: data.userId,
      message: data.message,
      timestamp: new Date(),
    });
  }
}
