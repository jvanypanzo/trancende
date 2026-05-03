import { ExternalPlaylist, ExternalTrack } from './entities/external-playlist.entity';
import { DeezerService } from './deezer.service';
export declare class ExternalPlaylistsResolver {
    private deezerService;
    constructor(deezerService: DeezerService);
    searchDeezerPlaylists(query: string, limit?: number): Promise<ExternalPlaylist[]>;
    getDeezerPlaylistDetails(playlistId: string): Promise<ExternalPlaylist>;
    getTrendingDeezerPlaylists(limit?: number): Promise<ExternalPlaylist[]>;
    searchDeezerTracks(query: string, limit?: number): Promise<ExternalTrack[]>;
    getDeezerArtistDetails(artistName: string): Promise<string>;
    getTrendingDeezerArtists(limit?: number): Promise<string>;
}
