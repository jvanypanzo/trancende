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
exports.MessagesService = void 0;
const common_1 = require("@nestjs/common");
const database_service_1 = require("../database/database.service");
let MessagesService = class MessagesService {
    constructor(databaseService) {
        this.databaseService = databaseService;
    }
    mapToMessage(row) {
        return {
            id: row.id,
            roomId: row.conversation_id,
            userId: row.sender_id,
            content: row.text,
            createdAt: row.created_at || new Date(),
            updatedAt: row.updated_at || new Date(),
        };
    }
    async create(roomId, userId, createMessageDto) {
        const data = await this.databaseService.insert('messages', {
            conversation_id: roomId,
            sender_id: userId,
            text: createMessageDto.content,
        });
        return this.mapToMessage(data);
    }
    async findByRoom(roomId, limit = 50, offset = 0) {
        const data = await this.databaseService.query('messages', {
            where: { conversation_id: roomId },
        });
        return data
            .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime())
            .map(row => this.mapToMessage(row));
    }
    async findOne(id) {
        const data = await this.databaseService.queryOne('messages', id);
        if (!data)
            return null;
        return this.mapToMessage(data);
    }
    async update(id, updateMessageDto) {
        return this.findOne(id);
    }
    async delete(id) {
        return this.databaseService.delete('messages', id);
    }
};
exports.MessagesService = MessagesService;
exports.MessagesService = MessagesService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [database_service_1.DatabaseService])
], MessagesService);
//# sourceMappingURL=messages.service.js.map