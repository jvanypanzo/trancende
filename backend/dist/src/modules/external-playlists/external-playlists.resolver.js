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
exports.ExternalPlaylistsResolver = void 0;
const graphql_1 = require("@nestjs/graphql");
const external_playlist_entity_1 = require("./entities/external-playlist.entity");
const deezer_service_1 = require("./deezer.service");
let ExternalPlaylistsResolver = class ExternalPlaylistsResolver {
    constructor(deezerService) {
        this.deezerService = deezerService;
    }
    async searchDeezerPlaylists(query, limit) {
        return this.deezerService.searchPlaylists(query, limit || 10);
    }
    async getDeezerPlaylistDetails(playlistId) {
        return this.deezerService.getPlaylistDetails(playlistId);
    }
    async getTrendingDeezerPlaylists(limit) {
        return this.deezerService.getTrendingPlaylists(limit || 20);
    }
    async searchDeezerTracks(query, limit) {
        return this.deezerService.searchTracks(query, limit || 20);
    }
    async getDeezerArtistDetails(artistName) {
        const artist = await this.deezerService.getArtistDetails(artistName);
        return JSON.stringify(artist);
    }
    async getTrendingDeezerArtists(limit) {
        const artists = await this.deezerService.getTrendingArtists(limit || 6);
        return JSON.stringify(artists);
    }
};
exports.ExternalPlaylistsResolver = ExternalPlaylistsResolver;
__decorate([
    (0, graphql_1.Query)(() => [external_playlist_entity_1.ExternalPlaylist]),
    __param(0, (0, graphql_1.Args)('query')),
    __param(1, (0, graphql_1.Args)('limit', { type: () => graphql_1.Int, nullable: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Number]),
    __metadata("design:returntype", Promise)
], ExternalPlaylistsResolver.prototype, "searchDeezerPlaylists", null);
__decorate([
    (0, graphql_1.Query)(() => external_playlist_entity_1.ExternalPlaylist, { nullable: true }),
    __param(0, (0, graphql_1.Args)('playlistId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ExternalPlaylistsResolver.prototype, "getDeezerPlaylistDetails", null);
__decorate([
    (0, graphql_1.Query)(() => [external_playlist_entity_1.ExternalPlaylist]),
    __param(0, (0, graphql_1.Args)('limit', { type: () => graphql_1.Int, nullable: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], ExternalPlaylistsResolver.prototype, "getTrendingDeezerPlaylists", null);
__decorate([
    (0, graphql_1.Query)(() => [external_playlist_entity_1.ExternalTrack]),
    __param(0, (0, graphql_1.Args)('query')),
    __param(1, (0, graphql_1.Args)('limit', { type: () => graphql_1.Int, nullable: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Number]),
    __metadata("design:returntype", Promise)
], ExternalPlaylistsResolver.prototype, "searchDeezerTracks", null);
__decorate([
    (0, graphql_1.Query)(() => String, { description: 'Get artist details from Deezer' }),
    __param(0, (0, graphql_1.Args)('artistName')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ExternalPlaylistsResolver.prototype, "getDeezerArtistDetails", null);
__decorate([
    (0, graphql_1.Query)(() => String, { description: 'Get trending artists from Deezer chart' }),
    __param(0, (0, graphql_1.Args)('limit', { type: () => graphql_1.Int, nullable: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], ExternalPlaylistsResolver.prototype, "getTrendingDeezerArtists", null);
exports.ExternalPlaylistsResolver = ExternalPlaylistsResolver = __decorate([
    (0, graphql_1.Resolver)(() => external_playlist_entity_1.ExternalPlaylist),
    __metadata("design:paramtypes", [deezer_service_1.DeezerService])
], ExternalPlaylistsResolver);
//# sourceMappingURL=external-playlists.resolver.js.map