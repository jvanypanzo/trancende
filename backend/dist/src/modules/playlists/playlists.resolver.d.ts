import { PlaylistsService } from './playlists.service';
import { Playlist } from './entities/playlist.entity';
import { CreatePlaylistDto } from './dto/create-playlist.dto';
import { User } from '@common/types';
export declare class PlaylistsResolver {
    private playlistsService;
    private readonly logger;
    constructor(playlistsService: PlaylistsService);
    playlists(user: User): Promise<Playlist[]>;
    playlist(id: string): Promise<Playlist | null>;
    createPlaylist(createPlaylistDto: CreatePlaylistDto, user: User): Promise<Playlist | null>;
    updatePlaylist(id: string, updatePlaylistDto: CreatePlaylistDto): Promise<Playlist | null>;
    deletePlaylist(id: string): Promise<boolean>;
    addSongToPlaylist(playlistId: string, songId: string): Promise<Playlist | null>;
    removeSongFromPlaylist(playlistId: string, songId: string): Promise<Playlist | null>;
}
