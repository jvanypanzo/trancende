import { ExternalPlaylist, ExternalTrack } from './entities/external-playlist.entity';
export declare class DeezerService {
    private readonly baseUrl;
    private readonly defaultTimeout;
    searchPlaylists(query: string, limit?: number): Promise<ExternalPlaylist[]>;
    getPlaylistDetails(playlistId: string): Promise<ExternalPlaylist>;
    getTrendingPlaylists(limit?: number): Promise<ExternalPlaylist[]>;
    searchTracks(query: string, limit?: number): Promise<ExternalTrack[]>;
    getTrendingArtists(limit?: number): Promise<any[]>;
    getArtistDetails(artistName: string): Promise<any>;
    private mapDeezerPlaylistToExternal;
    private mapDeezerTrackToExternal;
}
