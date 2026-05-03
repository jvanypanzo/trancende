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
var PlaylistsResolver_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.PlaylistsResolver = void 0;
const graphql_1 = require("@nestjs/graphql");
const common_1 = require("@nestjs/common");
const playlists_service_1 = require("./playlists.service");
const playlist_entity_1 = require("./entities/playlist.entity");
const create_playlist_dto_1 = require("./dto/create-playlist.dto");
const current_user_decorator_1 = require("../../common/decorators/current-user.decorator");
const jwt_auth_guard_1 = require("../../common/guards/jwt-auth.guard");
let PlaylistsResolver = PlaylistsResolver_1 = class PlaylistsResolver {
    constructor(playlistsService) {
        this.playlistsService = playlistsService;
        this.logger = new common_1.Logger(PlaylistsResolver_1.name);
    }
    async playlists(user) {
        return this.playlistsService.findAll(user.id);
    }
    async playlist(id) {
        return this.playlistsService.findOne(id);
    }
    async createPlaylist(createPlaylistDto, user) {
        this.logger.log(`[createPlaylist] Received DTO:`, {
            title: createPlaylistDto.title,
            description: createPlaylistDto.description,
            colorGradient: createPlaylistDto.colorGradient,
            hasImageUrl: !!createPlaylistDto.imageUrl,
            imageUrlLength: createPlaylistDto.imageUrl?.length || 0,
            tracksCount: createPlaylistDto.tracks?.length || 0,
        });
        return this.playlistsService.create(user.id, createPlaylistDto);
    }
    async updatePlaylist(id, updatePlaylistDto) {
        return this.playlistsService.update(id, updatePlaylistDto);
    }
    async deletePlaylist(id) {
        return this.playlistsService.delete(id);
    }
    async addSongToPlaylist(playlistId, songId) {
        return this.playlistsService.addSong(playlistId, songId);
    }
    async removeSongFromPlaylist(playlistId, songId) {
        return this.playlistsService.removeSong(playlistId, songId);
    }
};
exports.PlaylistsResolver = PlaylistsResolver;
__decorate([
    (0, graphql_1.Query)(() => [playlist_entity_1.Playlist]),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], PlaylistsResolver.prototype, "playlists", null);
__decorate([
    (0, graphql_1.Query)(() => playlist_entity_1.Playlist, { nullable: true }),
    __param(0, (0, graphql_1.Args)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], PlaylistsResolver.prototype, "playlist", null);
__decorate([
    (0, graphql_1.Mutation)(() => playlist_entity_1.Playlist, { nullable: true }),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __param(0, (0, graphql_1.Args)('createPlaylistDto')),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_playlist_dto_1.CreatePlaylistDto, Object]),
    __metadata("design:returntype", Promise)
], PlaylistsResolver.prototype, "createPlaylist", null);
__decorate([
    (0, graphql_1.Mutation)(() => playlist_entity_1.Playlist, { nullable: true }),
    __param(0, (0, graphql_1.Args)('id')),
    __param(1, (0, graphql_1.Args)('updatePlaylistDto')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, create_playlist_dto_1.CreatePlaylistDto]),
    __metadata("design:returntype", Promise)
], PlaylistsResolver.prototype, "updatePlaylist", null);
__decorate([
    (0, graphql_1.Mutation)(() => Boolean),
    __param(0, (0, graphql_1.Args)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], PlaylistsResolver.prototype, "deletePlaylist", null);
__decorate([
    (0, graphql_1.Mutation)(() => playlist_entity_1.Playlist, { nullable: true }),
    __param(0, (0, graphql_1.Args)('playlistId')),
    __param(1, (0, graphql_1.Args)('songId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], PlaylistsResolver.prototype, "addSongToPlaylist", null);
__decorate([
    (0, graphql_1.Mutation)(() => playlist_entity_1.Playlist, { nullable: true }),
    __param(0, (0, graphql_1.Args)('playlistId')),
    __param(1, (0, graphql_1.Args)('songId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], PlaylistsResolver.prototype, "removeSongFromPlaylist", null);
exports.PlaylistsResolver = PlaylistsResolver = PlaylistsResolver_1 = __decorate([
    (0, graphql_1.Resolver)(() => playlist_entity_1.Playlist),
    __metadata("design:paramtypes", [playlists_service_1.PlaylistsService])
], PlaylistsResolver);
//# sourceMappingURL=playlists.resolver.js.map