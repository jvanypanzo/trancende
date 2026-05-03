import { DatabaseService } from '../database/database.service';
import { Song } from './entities/song.entity';
import { CreateSongDto } from './dto/create-song.dto';
export declare class SongsService {
    private databaseService;
    constructor(databaseService: DatabaseService);
    create(createSongDto: CreateSongDto): Promise<Song>;
    findAll(): Promise<Song[]>;
    findOne(id: string): Promise<Song>;
    update(id: string, updateSongDto: CreateSongDto): Promise<Song>;
    delete(id: string): Promise<boolean>;
    search(query: string): Promise<Song[]>;
    likeSong(userId: string, songId: string, externalData?: {
        externalId?: string;
        externalSource?: string;
        title?: string;
        artist?: string;
        album?: string;
        imageUrl?: string;
        duration_ms?: number;
    }): Promise<boolean>;
    unlikeSong(userId: string, songId: string): Promise<boolean>;
    likedSongIds(userId: string): Promise<string[]>;
    likedSongs(userId: string): Promise<Song[]>;
    recentUploads(limit?: number): Promise<Song[]>;
}
