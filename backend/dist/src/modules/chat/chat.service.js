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
Object.defineProperty(exports, "__esModule", { value: true });
exports.ChatService = void 0;
const common_1 = require("@nestjs/common");
const database_service_1 = require("../database/database.service");
let ChatService = class ChatService {
    constructor(databaseService) {
        this.databaseService = databaseService;
    }
    mapToChatRoom(row) {
        return {
            id: row.id,
            name: 'Conversation',
            participantIds: [row.user1_id, row.user2_id],
            createdAt: row.created_at || new Date(),
            updatedAt: row.updated_at || new Date(),
        };
    }
    async createRoom(userId, createChatRoomDto) {
        const existingAsUser1 = await this.databaseService.query('conversations', { where: { user1_id: userId } });
        const existingAsUser2 = await this.databaseService.query('conversations', { where: { user2_id: userId } });
        const all = [...existingAsUser1, ...existingAsUser2];
        const existing = all.find((r) => (r.user1_id === userId && r.user2_id === createChatRoomDto.targetUserId) ||
            (r.user2_id === userId && r.user1_id === createChatRoomDto.targetUserId));
        if (existing) {
            return this.mapToChatRoom(existing);
        }
        try {
            const data = await this.databaseService.insert('conversations', {
                user1_id: userId,
                user2_id: createChatRoomDto.targetUserId,
            });
            return this.mapToChatRoom(data);
        }
        catch (error) {
            const eAsUser1 = await this.databaseService.query('conversations', { where: { user1_id: userId } });
            const eAsUser2 = await this.databaseService.query('conversations', { where: { user2_id: userId } });
            const newAll = [...eAsUser1, ...eAsUser2];
            const newlyCreated = newAll.find((r) => (r.user1_id === userId && r.user2_id === createChatRoomDto.targetUserId) ||
                (r.user2_id === userId && r.user1_id === createChatRoomDto.targetUserId));
            if (newlyCreated) {
                return this.mapToChatRoom(newlyCreated);
            }
            throw error;
        }
    }
    async findAllRooms(userId) {
        const asUser1 = await this.databaseService.query('conversations', { where: { user1_id: userId } });
        const asUser2 = await this.databaseService.query('conversations', { where: { user2_id: userId } });
        return [...asUser1, ...asUser2].map(row => this.mapToChatRoom(row));
    }
    async findRoomById(id) {
        const data = await this.databaseService.queryOne('conversations', id);
        if (!data)
            return null;
        return this.mapToChatRoom(data);
    }
    async updateRoom(id, updateChatRoomDto) {
        return this.findRoomById(id);
    }
    async deleteRoom(id) {
        return this.databaseService.delete('conversations', id);
    }
    async addParticipant(roomId, userId) {
        return this.findRoomById(roomId);
    }
    async removeParticipant(roomId, userId) {
        return this.findRoomById(roomId);
    }
};
exports.ChatService = ChatService;
exports.ChatService = ChatService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [database_service_1.DatabaseService])
], ChatService);
//# sourceMappingURL=chat.service.js.map