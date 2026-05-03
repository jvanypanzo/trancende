"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ChatResolver = void 0;
const graphql_1 = require("@nestjs/graphql");
const common_1 = require("@nestjs/common");
const chat_service_1 = require("./chat.service");
const chat_room_entity_1 = require("./entities/chat-room.entity");
const create_chat_room_dto_1 = require("./dto/create-chat-room.dto");
const current_user_decorator_1 = require("../../common/decorators/current-user.decorator");
const jwt_auth_guard_1 = require("../../common/guards/jwt-auth.guard");
let ChatResolver = class ChatResolver {
    constructor(chatService) {
        this.chatService = chatService;
    }
    async chatRooms(user) {
        return this.chatService.findAllRooms(user.id);
    }
    async chatRoom(id) {
        return this.chatService.findRoomById(id);
    }
    async createChatRoom(createChatRoomDto, user) {
        return this.chatService.createRoom(user.id, createChatRoomDto);
    }
    async updateChatRoom(id, updateChatRoomDto) {
        return this.chatService.updateRoom(id, updateChatRoomDto);
    }
    async deleteChatRoom(id) {
        return this.chatService.deleteRoom(id);
    }
    async addParticipantToRoom(roomId, userId) {
        return this.chatService.addParticipant(roomId, userId);
    }
    async removeParticipantFromRoom(roomId, userId) {
        return this.chatService.removeParticipant(roomId, userId);
    }
};
exports.ChatResolver = ChatResolver;
__decorate([
    (0, graphql_1.Query)(() => [chat_room_entity_1.ChatRoom]),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ChatResolver.prototype, "chatRooms", null);
__decorate([
    (0, graphql_1.Query)(() => chat_room_entity_1.ChatRoom, { nullable: true }),
    __param(0, (0, graphql_1.Args)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ChatResolver.prototype, "chatRoom", null);
__decorate([
    (0, graphql_1.Mutation)(() => chat_room_entity_1.ChatRoom),
    __param(0, (0, graphql_1.Args)('createChatRoomDto')),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_chat_room_dto_1.CreateChatRoomDto, Object]),
    __metadata("design:returntype", Promise)
], ChatResolver.prototype, "createChatRoom", null);
__decorate([
    (0, graphql_1.Mutation)(() => chat_room_entity_1.ChatRoom),
    __param(0, (0, graphql_1.Args)('id')),
    __param(1, (0, graphql_1.Args)('updateChatRoomDto')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, create_chat_room_dto_1.CreateChatRoomDto]),
    __metadata("design:returntype", Promise)
], ChatResolver.prototype, "updateChatRoom", null);
__decorate([
    (0, graphql_1.Mutation)(() => Boolean),
    __param(0, (0, graphql_1.Args)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ChatResolver.prototype, "deleteChatRoom", null);
__decorate([
    (0, graphql_1.Mutation)(() => chat_room_entity_1.ChatRoom),
    __param(0, (0, graphql_1.Args)('roomId')),
    __param(1, (0, graphql_1.Args)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], ChatResolver.prototype, "addParticipantToRoom", null);
__decorate([
    (0, graphql_1.Mutation)(() => chat_room_entity_1.ChatRoom),
    __param(0, (0, graphql_1.Args)('roomId')),
    __param(1, (0, graphql_1.Args)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], ChatResolver.prototype, "removeParticipantFromRoom", null);
exports.ChatResolver = ChatResolver = __decorate([
    (0, graphql_1.Resolver)(() => chat_room_entity_1.ChatRoom),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __metadata("design:paramtypes", [chat_service_1.ChatService])
], ChatResolver);
//# sourceMappingURL=chat.resolver.js.map