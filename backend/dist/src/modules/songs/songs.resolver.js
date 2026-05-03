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
exports.SongsResolver = void 0;
const graphql_1 = require("@nestjs/graphql");
const common_1 = require("@nestjs/common");
const songs_service_1 = require("./songs.service");
const song_entity_1 = require("./entities/song.entity");
const create_song_dto_1 = require("./dto/create-song.dto");
const current_user_decorator_1 = require("../../common/decorators/current-user.decorator");
const jwt_auth_guard_1 = require("../../common/guards/jwt-auth.guard");
let SongsResolver = class SongsResolver {
    constructor(songsService) {
        this.songsService = songsService;
    }
    async songs() {
        return this.songsService.findAll();
    }
    async song(id) {
        return this.songsService.findOne(id);
    }
    async searchSongs(query) {
        return this.songsService.search(query);
    }
    async recentUploads(limit) {
        return this.songsService.recentUploads(limit);
    }
    async createSong(createSongDto) {
        return this.songsService.create(createSongDto);
    }
    async updateSong(id, updateSongDto) {
        return this.songsService.update(id, updateSongDto);
    }
    async deleteSong(id) {
        return this.songsService.delete(id);
    }
    async likedSongIds(user) {
        return this.songsService.likedSongIds(user.id);
    }
    async likedSongs(user) {
        return this.songsService.likedSongs(user.id);
    }
    async likeSong(songId, externalId, externalSource, title, artist, album, imageUrl, duration_ms, user) {
        if (!user)
            return false;
        return this.songsService.likeSong(user.id, songId, {
            externalId,
            externalSource,
            title,
            artist,
            album,
            imageUrl,
            duration_ms,
        });
    }
    async unlikeSong(songId, user) {
        return this.songsService.unlikeSong(user.id, songId);
    }
};
exports.SongsResolver = SongsResolver;
__decorate([
    (0, graphql_1.Query)(() => [song_entity_1.Song]),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], SongsResolver.prototype, "songs", null);
__decorate([
    (0, graphql_1.Query)(() => song_entity_1.Song, { nullable: true }),
    __param(0, (0, graphql_1.Args)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], SongsResolver.prototype, "song", null);
__decorate([
    (0, graphql_1.Query)(() => [song_entity_1.Song]),
    __param(0, (0, graphql_1.Args)('query')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], SongsResolver.prototype, "searchSongs", null);
__decorate([
    (0, graphql_1.Query)(() => [song_entity_1.Song]),
    __param(0, (0, graphql_1.Args)('limit', { defaultValue: 12 })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], SongsResolver.prototype, "recentUploads", null);
__decorate([
    (0, graphql_1.Mutation)(() => song_entity_1.Song),
    __param(0, (0, graphql_1.Args)('createSongDto')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_song_dto_1.CreateSongDto]),
    __metadata("design:returntype", Promise)
], SongsResolver.prototype, "createSong", null);
__decorate([
    (0, graphql_1.Mutation)(() => song_entity_1.Song),
    __param(0, (0, graphql_1.Args)('id')),
    __param(1, (0, graphql_1.Args)('updateSongDto')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, create_song_dto_1.CreateSongDto]),
    __metadata("design:returntype", Promise)
], SongsResolver.prototype, "updateSong", null);
__decorate([
    (0, graphql_1.Mutation)(() => Boolean),
    __param(0, (0, graphql_1.Args)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], SongsResolver.prototype, "deleteSong", null);
__decorate([
    (0, graphql_1.Query)(() => [String]),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], SongsResolver.prototype, "likedSongIds", null);
__decorate([
    (0, graphql_1.Query)(() => [song_entity_1.Song]),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], SongsResolver.prototype, "likedSongs", null);
__decorate([
    (0, graphql_1.Mutation)(() => Boolean),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __param(0, (0, graphql_1.Args)('songId')),
    __param(1, (0, graphql_1.Args)('externalId', { nullable: true })),
    __param(2, (0, graphql_1.Args)('externalSource', { nullable: true })),
    __param(3, (0, graphql_1.Args)('title', { nullable: true })),
    __param(4, (0, graphql_1.Args)('artist', { nullable: true })),
    __param(5, (0, graphql_1.Args)('album', { nullable: true })),
    __param(6, (0, graphql_1.Args)('imageUrl', { nullable: true })),
    __param(7, (0, graphql_1.Args)('duration_ms', { nullable: true })),
    __param(8, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String, String, String, String, String, Number, Object]),
    __metadata("design:returntype", Promise)
], SongsResolver.prototype, "likeSong", null);
__decorate([
    (0, graphql_1.Mutation)(() => Boolean),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __param(0, (0, graphql_1.Args)('songId')),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], SongsResolver.prototype, "unlikeSong", null);
exports.SongsResolver = SongsResolver = __decorate([
    (0, graphql_1.Resolver)(() => song_entity_1.Song),
    __metadata("design:paramtypes", [songs_service_1.SongsService])
], SongsResolver);
//# sourceMappingURL=songs.resolver.js.map