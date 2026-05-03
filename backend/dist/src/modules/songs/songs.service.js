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
exports.SongsService = void 0;
const common_1 = require("@nestjs/common");
const uuid_1 = require("uuid");
const database_service_1 = require("../database/database.service");
let SongsService = class SongsService {
    constructor(databaseService) {
        this.databaseService = databaseService;
    }
    async create(createSongDto) {
        const dataToInsert = { ...createSongDto };
        if (dataToInsert.fileUrl !== undefined) {
            dataToInsert.audio_url = dataToInsert.fileUrl;
            delete dataToInsert.fileUrl;
        }
        if (dataToInsert.imageUrl !== undefined) {
            dataToInsert.image_url = dataToInsert.imageUrl;
            delete dataToInsert.imageUrl;
        }
        if (dataToInsert.uploaderId !== undefined) {
            dataToInsert.uploader_id = dataToInsert.uploaderId;
            delete dataToInsert.uploaderId;
        }
        return this.databaseService.insert('songs', dataToInsert);
    }
    async findAll() {
        return this.databaseService.query('songs');
    }
    async findOne(id) {
        return this.databaseService.queryOne('songs', id);
    }
    async update(id, updateSongDto) {
        return this.databaseService.update('songs', id, updateSongDto);
    }
    async delete(id) {
        return this.databaseService.delete('songs', id);
    }
    async search(query) {
        return this.databaseService.query('songs', {
            where: {
                title: { ilike: `%${query}%` },
            },
        });
    }
    async likeSong(userId, songId, externalData) {
        const client = this.databaseService.getClient();
        try {
            let actualSongId = songId;
            if (externalData?.externalId) {
                const { data: existing } = await client
                    .from('songs')
                    .select('id')
                    .eq('external_id', externalData.externalId)
                    .eq('external_source', externalData.externalSource || 'deezer')
                    .maybeSingle();
                if (existing) {
                    actualSongId = existing.id;
                }
                else {
                    actualSongId = (0, uuid_1.v4)();
                    const { error: createError } = await client
                        .from('songs')
                        .insert({
                        id: actualSongId,
                        title: externalData.title || 'Unknown',
                        artist: externalData.artist || 'Unknown',
                        album: externalData.album || null,
                        image_url: externalData.imageUrl || null,
                        duration_ms: externalData.duration_ms || 0,
                        external_id: externalData.externalId,
                        external_source: externalData.externalSource || 'deezer',
                        is_public: true,
                        plays: 0,
                    });
                    if (createError) {
                        console.error('[SongsService] Error creating external song:', createError);
                        throw createError;
                    }
                }
            }
            const { error } = await client
                .from('song_likes')
                .upsert({ user_id: userId, song_id: actualSongId }, { onConflict: 'user_id,song_id' });
            if (error)
                throw new Error(`Like error: ${error.message}`);
            return true;
        }
        catch (error) {
            console.error('[SongsService] likeSong error:', error);
            throw new Error(`Like error: ${error.message}`);
        }
    }
    async unlikeSong(userId, songId) {
        const client = this.databaseService.getClient();
        const { error } = await client
            .from('song_likes')
            .delete()
            .eq('user_id', userId)
            .eq('song_id', songId);
        if (error)
            throw new Error(`Unlike error: ${error.message}`);
        return true;
    }
    async likedSongIds(userId) {
        const client = this.databaseService.getClient();
        const { data, error } = await client
            .from('song_likes')
            .select('song_id')
            .eq('user_id', userId);
        if (error)
            throw new Error(`Liked songs error: ${error.message}`);
        return (data || []).map((r) => r.song_id);
    }
    async likedSongs(userId) {
        const client = this.databaseService.getClient();
        const { data, error } = await client
            .from('song_likes')
            .select('songs(*)')
            .eq('user_id', userId)
            .order('created_at', { ascending: false });
        if (error)
            throw new Error(`Liked songs error: ${error.message}`);
        return (data || []).map((r) => {
            const s = r.songs;
            return {
                id: s.id,
                title: s.title,
                artist: s.artist,
                album: s.album || '',
                genre: s.genre,
                duration_ms: s.duration_ms,
                year: s.year,
                imageUrl: s.image_url,
                fileUrl: s.file_url,
                plays: s.plays || 0,
                uploaderId: s.uploader_id,
                isPublic: s.is_public ?? false,
                externalId: s.external_id,
                externalSource: s.external_source,
                audioUrl: s.audio_url,
                createdAt: new Date(s.created_at),
                updatedAt: new Date(s.updated_at),
            };
        });
    }
    async recentUploads(limit = 12) {
        const client = this.databaseService.getClient();
        const oneWeekAgo = new Date();
        oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
        const oneWeekAgoISO = oneWeekAgo.toISOString();
        const { data, error } = await client
            .from('songs')
            .select('*')
            .eq('external_source', 'internal')
            .gte('created_at', oneWeekAgoISO)
            .order('created_at', { ascending: false })
            .limit(limit);
        if (error)
            throw new Error(`Recent uploads error: ${error.message}`);
        return (data || []).map((s) => ({
            id: s.id,
            title: s.title,
            artist: s.artist,
            album: s.album || '',
            genre: s.genre,
            duration_ms: s.duration_ms,
            year: s.year,
            imageUrl: s.image_url,
            fileUrl: s.file_url,
            plays: s.plays || 0,
            uploaderId: s.uploader_id,
            isPublic: s.is_public ?? false,
            externalId: s.external_id,
            externalSource: s.external_source,
            audioUrl: s.audio_url,
            createdAt: new Date(s.created_at),
            updatedAt: new Date(s.updated_at),
        }));
    }
};
exports.SongsService = SongsService;
exports.SongsService = SongsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [database_service_1.DatabaseService])
], SongsService);
//# sourceMappingURL=songs.service.js.map