"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DeezerService = void 0;
const common_1 = require("@nestjs/common");
let DeezerService = class DeezerService {
    constructor() {
        this.baseUrl = 'https://api.deezer.com';
        this.defaultTimeout = 5000;
    }
    async searchPlaylists(query, limit = 10) {
        if (!query || query.trim().length === 0) {
            throw new common_1.BadRequestException('Search query cannot be empty');
        }
        try {
            const encodedQuery = encodeURIComponent(query);
            const response = await Promise.race([
                fetch(`${this.baseUrl}/search/playlist?q=${encodedQuery}&limit=${limit}`),
                new Promise((_, reject) => setTimeout(() => reject(new Error('Deezer API timeout')), this.defaultTimeout)),
            ]);
            if (!response.ok) {
                if (response.status === 429) {
                    throw new common_1.HttpException('Deezer API rate limit exceeded', common_1.HttpStatus.TOO_MANY_REQUESTS);
                }
                throw new common_1.HttpException(`Deezer API error: ${response.statusText}`, common_1.HttpStatus.BAD_GATEWAY);
            }
            const data = await response.json();
            const playlists = data.data || [];
            return playlists.map((playlist) => this.mapDeezerPlaylistToExternal(playlist));
        }
        catch (error) {
            if (error instanceof common_1.HttpException) {
                throw error;
            }
            throw new common_1.HttpException(`Failed to search Deezer playlists: ${error instanceof Error ? error.message : 'Unknown error'}`, common_1.HttpStatus.BAD_GATEWAY);
        }
    }
    async getPlaylistDetails(playlistId) {
        if (!playlistId || playlistId.trim().length === 0) {
            throw new common_1.BadRequestException('Playlist ID cannot be empty');
        }
        try {
            const response = await Promise.race([
                fetch(`${this.baseUrl}/playlist/${playlistId}`),
                new Promise((_, reject) => setTimeout(() => reject(new Error('Deezer API timeout')), this.defaultTimeout)),
            ]);
            if (!response.ok) {
                if (response.status === 404) {
                    throw new common_1.HttpException('Playlist not found on Deezer', common_1.HttpStatus.NOT_FOUND);
                }
                if (response.status === 429) {
                    throw new common_1.HttpException('Deezer API rate limit exceeded', common_1.HttpStatus.TOO_MANY_REQUESTS);
                }
                throw new common_1.HttpException(`Deezer API error: ${response.statusText}`, common_1.HttpStatus.BAD_GATEWAY);
            }
            const playlistData = await response.json();
            console.log('Playlist data from Deezer:', playlistData);
            const externalPlaylist = this.mapDeezerPlaylistToExternal(playlistData);
            try {
                const tracksResponse = await Promise.race([
                    fetch(`${this.baseUrl}/playlist/${playlistId}/tracks?limit=1000`),
                    new Promise((_, reject) => setTimeout(() => reject(new Error('Tracks API timeout')), this.defaultTimeout)),
                ]);
                if (tracksResponse.ok) {
                    const tracksData = await tracksResponse.json();
                    console.log('Tracks data from Deezer:', tracksData);
                    if (tracksData.data && Array.isArray(tracksData.data)) {
                        externalPlaylist.tracks = tracksData.data.map((track) => this.mapDeezerTrackToExternal(track));
                    }
                }
            }
            catch (tracksError) {
                console.error('Failed to fetch tracks:', tracksError);
            }
            return externalPlaylist;
        }
        catch (error) {
            if (error instanceof common_1.HttpException) {
                throw error;
            }
            throw new common_1.HttpException(`Failed to fetch Deezer playlist details: ${error instanceof Error ? error.message : 'Unknown error'}`, common_1.HttpStatus.BAD_GATEWAY);
        }
    }
    async getTrendingPlaylists(limit = 20) {
        try {
            const response = await Promise.race([
                fetch(`${this.baseUrl}/chart/0/playlists?limit=${limit}`),
                new Promise((_, reject) => setTimeout(() => reject(new Error('Deezer API timeout')), this.defaultTimeout)),
            ]);
            if (!response.ok) {
                throw new common_1.HttpException(`Deezer API error: ${response.statusText}`, common_1.HttpStatus.BAD_GATEWAY);
            }
            const data = await response.json();
            const playlists = data.data || [];
            return playlists.map((playlist) => this.mapDeezerPlaylistToExternal(playlist));
        }
        catch (error) {
            if (error instanceof common_1.HttpException) {
                throw error;
            }
            throw new common_1.HttpException(`Failed to fetch Deezer trending playlists: ${error instanceof Error ? error.message : 'Unknown error'}`, common_1.HttpStatus.BAD_GATEWAY);
        }
    }
    async searchTracks(query, limit = 20) {
        if (!query || query.trim().length === 0) {
            throw new common_1.BadRequestException('Search query cannot be empty');
        }
        try {
            const encodedQuery = encodeURIComponent(query);
            const response = await Promise.race([
                fetch(`${this.baseUrl}/search/track?q=${encodedQuery}&limit=${limit}`),
                new Promise((_, reject) => setTimeout(() => reject(new Error('Deezer API timeout')), this.defaultTimeout)),
            ]);
            if (!response.ok) {
                if (response.status === 429) {
                    throw new common_1.HttpException('Deezer API rate limit exceeded', common_1.HttpStatus.TOO_MANY_REQUESTS);
                }
                throw new common_1.HttpException(`Deezer API error: ${response.statusText}`, common_1.HttpStatus.BAD_GATEWAY);
            }
            const data = await response.json();
            const tracks = data.data || [];
            return tracks.map((track) => this.mapDeezerTrackToExternal(track));
        }
        catch (error) {
            if (error instanceof common_1.HttpException) {
                throw error;
            }
            throw new common_1.HttpException(`Failed to search Deezer tracks: ${error instanceof Error ? error.message : 'Unknown error'}`, common_1.HttpStatus.BAD_GATEWAY);
        }
    }
    async getTrendingArtists(limit = 6) {
        try {
            const response = await Promise.race([
                fetch(`${this.baseUrl}/chart/0/artists?limit=${limit}`),
                new Promise((_, reject) => setTimeout(() => reject(new Error('Deezer API timeout')), this.defaultTimeout)),
            ]);
            if (!response.ok) {
                throw new common_1.HttpException(`Deezer API error: ${response.statusText}`, common_1.HttpStatus.BAD_GATEWAY);
            }
            const data = await response.json();
            const artists = data.data || [];
            return artists.slice(0, limit).map((artist) => ({
                id: String(artist.id),
                name: artist.name,
                picture: artist.picture_big || artist.picture_medium || artist.picture || '',
                fans: artist.nb_fan || 0,
                albums: artist.nb_album || 0,
                link: artist.link || '',
            }));
        }
        catch (error) {
            if (error instanceof common_1.HttpException) {
                throw error;
            }
            throw new common_1.HttpException(`Failed to fetch trending artists: ${error instanceof Error ? error.message : 'Unknown error'}`, common_1.HttpStatus.BAD_GATEWAY);
        }
    }
    async getArtistDetails(artistName) {
        if (!artistName || artistName.trim().length === 0) {
            throw new common_1.BadRequestException('Artist name cannot be empty');
        }
        try {
            const encodedName = encodeURIComponent(artistName);
            const searchResponse = await Promise.race([
                fetch(`${this.baseUrl}/search/artist?q=${encodedName}&limit=1`),
                new Promise((_, reject) => setTimeout(() => reject(new Error('Deezer API timeout')), this.defaultTimeout)),
            ]);
            if (!searchResponse.ok) {
                if (searchResponse.status === 429) {
                    throw new common_1.HttpException('Deezer API rate limit exceeded', common_1.HttpStatus.TOO_MANY_REQUESTS);
                }
                throw new common_1.HttpException(`Deezer API error: ${searchResponse.statusText}`, common_1.HttpStatus.BAD_GATEWAY);
            }
            const searchData = await searchResponse.json();
            const artists = searchData.data || [];
            if (artists.length === 0) {
                throw new common_1.HttpException('Artist not found', common_1.HttpStatus.NOT_FOUND);
            }
            const artist = artists[0];
            const detailsResponse = await Promise.race([
                fetch(`${this.baseUrl}/artist/${artist.id}/top?limit=20`),
                new Promise((_, reject) => setTimeout(() => reject(new Error('Deezer API timeout')), this.defaultTimeout)),
            ]);
            if (!detailsResponse.ok) {
                throw new common_1.HttpException(`Failed to fetch artist details: ${detailsResponse.statusText}`, common_1.HttpStatus.BAD_GATEWAY);
            }
            const detailsData = await detailsResponse.json();
            const topTracks = detailsData.data || [];
            return {
                id: String(artist.id),
                name: artist.name,
                picture: artist.picture_big || artist.picture_medium || artist.picture || '',
                fans: artist.nb_fan || 0,
                albums: artist.nb_album || 0,
                link: artist.link || '',
                topTracks: topTracks.map((track) => this.mapDeezerTrackToExternal(track)),
            };
        }
        catch (error) {
            if (error instanceof common_1.HttpException) {
                throw error;
            }
            throw new common_1.HttpException(`Failed to fetch artist details: ${error instanceof Error ? error.message : 'Unknown error'}`, common_1.HttpStatus.BAD_GATEWAY);
        }
    }
    mapDeezerPlaylistToExternal(playlist) {
        return {
            id: String(playlist.id || 'unknown'),
            title: playlist.title || 'Untitled Playlist',
            description: playlist.description || '',
            imageUrl: playlist.picture_medium || '',
            author: playlist.creator?.name || 'Unknown Author',
            tracksCount: playlist.nb_tracks || 0,
            source: 'deezer',
            externalUrl: playlist.link || '',
            createdAt: new Date(),
        };
    }
    mapDeezerTrackToExternal(track) {
        return {
            id: String(track.id || 'unknown'),
            title: track.title || 'Untitled Track',
            artist: track.artist?.name || 'Unknown Artist',
            albumName: track.album?.title || 'Unknown Album',
            imageUrl: track.album?.cover_medium || '',
            durationSeconds: track.duration || 0,
            externalUrl: track.link || '',
            source: 'deezer',
            audioUrl: track.preview || '',
        };
    }
};
exports.DeezerService = DeezerService;
exports.DeezerService = DeezerService = __decorate([
    (0, common_1.Injectable)()
], DeezerService);
//# sourceMappingURL=deezer.service.js.map