import { SongsService } from './songs.service';
import { Song } from './entities/song.entity';
import { CreateSongDto } from './dto/create-song.dto';
import { User } from '@common/types';
export declare class SongsResolver {
    private songsService;
    constructor(songsService: SongsService);
    songs(): Promise<Song[]>;
    song(id: string): Promise<Song>;
    searchSongs(query: string): Promise<Song[]>;
    recentUploads(limit: number): Promise<Song[]>;
    createSong(createSongDto: CreateSongDto): Promise<Song>;
    updateSong(id: string, updateSongDto: CreateSongDto): Promise<Song>;
    deleteSong(id: string): Promise<boolean>;
    likedSongIds(user: User): Promise<string[]>;
    likedSongs(user: User): Promise<Song[]>;
    likeSong(songId: string, externalId?: string, externalSource?: string, title?: string, artist?: string, album?: string, imageUrl?: string, duration_ms?: number, user?: User): Promise<boolean>;
    unlikeSong(songId: string, user: User): Promise<boolean>;
}
