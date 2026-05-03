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
exports.FoldersService = void 0;
const common_1 = require("@nestjs/common");
const database_service_1 = require("../database/database.service");
let FoldersService = class FoldersService {
    constructor(databaseService) {
        this.databaseService = databaseService;
    }
    async create(userId, createFolderDto) {
        if (!userId) {
            throw new common_1.BadRequestException('User ID is required');
        }
        return this.databaseService.insert('folders', {
            ...createFolderDto,
            owner_id: userId,
        });
    }
    async findAll(userId) {
        return this.databaseService.query('folders', { owner_id: userId });
    }
    async findOne(id) {
        return this.databaseService.queryOne('folders', id);
    }
    async findByParent(parentFolderId) {
        return this.databaseService.query('folders', {
            parent_folder_id: parentFolderId,
        });
    }
    async update(id, updateFolderDto) {
        return this.databaseService.update('folders', id, updateFolderDto);
    }
    async delete(id) {
        return this.databaseService.delete('folders', id);
    }
    async addPlaylistToFolder(folderId, dto) {
        const position = dto.position || 1;
        await this.databaseService.insert('folder_playlists', {
            folder_id: folderId,
            playlist_id: dto.playlistId,
            position,
        });
    }
    async removePlaylistFromFolder(folderId, playlistId) {
        try {
            await this.databaseService.query(`DELETE FROM public.folder_playlists 
         WHERE folder_id = $1 AND playlist_id = $2`, [folderId, playlistId]);
            return true;
        }
        catch (error) {
            console.error('Error removing playlist from folder:', error);
            return false;
        }
    }
    async getPlaylistsInFolder(folderId) {
        return this.databaseService.query(`
      select p.* from public.playlists p
      join public.folder_playlists fp on p.id = fp.playlist_id
      where fp.folder_id = $1
      order by fp.position asc
      `, [folderId]);
    }
};
exports.FoldersService = FoldersService;
exports.FoldersService = FoldersService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [database_service_1.DatabaseService])
], FoldersService);
//# sourceMappingURL=folders.service.js.map