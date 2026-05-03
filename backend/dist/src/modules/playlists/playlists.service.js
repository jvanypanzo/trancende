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
var PlaylistsService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.PlaylistsService = void 0;
const common_1 = require("@nestjs/common");
const database_service_1 = require("../database/database.service");
const storage_service_1 = require("../storage/storage.service");
const playlist_entity_1 = require("./entities/playlist.entity");
let PlaylistsService = PlaylistsService_1 = class PlaylistsService {
    constructor(databaseService, storageService) {
        this.databaseService = databaseService;
        this.storageService = storageService;
        this.logger = new common_1.Logger(PlaylistsService_1.name);
    }
    mapToPlaylist(row) {
        if (!row)
            return null;
        const playlist = new playlist_entity_1.Playlist();
        playlist.id = row.id;
        playlist.title = row.title;
        playlist.description = row.description;
        playlist.ownerId = row.owner_id;
        playlist.imageUrl = row.image_url;
        playlist.backgroundImageUrl = row.background_image_url;
        playlist.colorGradient = row.color_gradient;
        playlist.isPublic = row.is_public;
        playlist.isCollaborative = row.is_collaborative;
        playlist.songsCount = row.songs_count || 0;
        playlist.likesCount = row.likes_count || 0;
        playlist.createdAt = new Date(row.created_at);
        playlist.updatedAt = new Date(row.updated_at);
        if (row.playlist_songs) {
            const sorted = [...row.playlist_songs].sort((a, b) => a.position - b.position);
            playlist.songs = sorted.map((ps) => {
                const songRow = ps.songs;
                return {
                    id: songRow.id,
                    title: songRow.title,
                    artist: songRow.artist,
                    album: songRow.album,
                    genre: songRow.genre,
                    duration_ms: songRow.duration_ms,
                    year: songRow.year,
                    imageUrl: songRow.image_url,
                    fileUrl: songRow.file_url,
                    plays: songRow.plays || 0,
                    uploaderId: songRow.uploader_id,
                    isPublic: songRow.is_public,
                    externalId: songRow.external_id,
                    externalSource: songRow.external_source,
                    audioUrl: songRow.audio_url,
                    createdAt: new Date(songRow.created_at),
                    updatedAt: new Date(songRow.updated_at),
                };
            });
        }
        return playlist;
    }
    async create(userId, createPlaylistDto) {
        const { tracks, ...playlistData } = createPlaylistDto;
        let imageUrl = playlistData.imageUrl;
        const playlist = await this.databaseService.insert('playlists', {
            title: playlistData.title,
            description: playlistData.description,
            color_gradient: playlistData.colorGradient,
            image_url: null,
            is_public: playlistData.isPublic ?? false,
            owner_id: userId,
        });
        if (imageUrl && imageUrl.startsWith('data:')) {
            try {
                this.logger.log(`[Playlist ${playlist.id}] Uploading image...`);
                const base64Parts = imageUrl.split(',');
                const base64Data = base64Parts[1];
                if (!base64Data) {
                    throw new Error('No base64 data found in image URL');
                }
                this.logger.log(`[Playlist ${playlist.id}] Base64 data length: ${base64Data.length}`);
                const imageBuffer = Buffer.from(base64Data, 'base64');
                this.logger.log(`[Playlist ${playlist.id}] Buffer created, size: ${imageBuffer.length} bytes`);
                imageUrl = await this.storageService.uploadPlaylistImage(playlist.id, imageBuffer, userId);
                this.logger.log(`[Playlist ${playlist.id}] Image uploaded successfully: ${imageUrl}`);
                await this.databaseService.update('playlists', playlist.id, {
                    image_url: imageUrl,
                });
                playlist.image_url = imageUrl;
            }
            catch (error) {
                this.logger.error(`[Playlist ${playlist.id}] Failed to upload image:`, error);
            }
        }
        else {
            this.logger.log(`[Playlist ${playlist.id}] No image provided or not base64 format`);
        }
        if (tracks && tracks.length > 0) {
            await this.addTracksToPlaylist(playlist.id, tracks, userId);
        }
        return this.findOne(playlist.id);
    }
    async addTracksToPlaylist(playlistId, tracks, userId) {
        for (let position = 0; position < tracks.length; position++) {
            const track = tracks[position];
            let songId;
            if (track.id) {
                songId = track.id;
            }
            else if (track.externalId && track.source === 'deezer') {
                const externalSong = await this.databaseService.insert('songs', {
                    title: track.title || 'Unknown Track',
                    artist: track.artist || 'Unknown Artist',
                    duration_ms: (track.durationSeconds || 0) * 1000,
                    image_url: track.imageUrl || null,
                    external_id: track.externalId,
                    external_source: 'deezer',
                    audio_url: track.audioUrl || null,
                    plays: 0,
                    is_public: false,
                });
                songId = externalSong.id;
            }
            else {
                continue;
            }
            await this.databaseService.insert('playlist_songs', {
                playlist_id: playlistId,
                song_id: songId,
                position: position + 1,
                added_by_id: userId,
            });
        }
    }
    async findAll(userId) {
        const { data, error } = await this.databaseService.getClient()
            .from('playlists')
            .select('*, playlist_songs(position, songs(*))')
            .eq('owner_id', userId);
        if (error || !data)
            return [];
        return data.map(row => this.mapToPlaylist(row)).filter((p) => p !== null);
    }
    async findOne(id) {
        const { data, error } = await this.databaseService.getClient()
            .from('playlists')
            .select('*, playlist_songs(position, songs(*))')
            .eq('id', id)
            .single();
        if (error || !data)
            return null;
        return this.mapToPlaylist(data);
    }
    async update(id, updatePlaylistDto) {
        const data = await this.databaseService.update('playlists', id, updatePlaylistDto);
        return this.mapToPlaylist(data);
    }
    async delete(id) {
        return this.databaseService.delete('playlists', id);
    }
    async addSong(playlistId, songId) {
        await this.databaseService.addRelation('playlists', playlistId, 'songs', songId);
        return this.findOne(playlistId);
    }
    async removeSong(playlistId, songId) {
        await this.databaseService.removeRelation('playlists', playlistId, 'songs', songId);
        return this.findOne(playlistId);
    }
};
exports.PlaylistsService = PlaylistsService;
exports.PlaylistsService = PlaylistsService = PlaylistsService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [database_service_1.DatabaseService,
        storage_service_1.StorageService])
], PlaylistsService);
//# sourceMappingURL=playlists.service.js.map