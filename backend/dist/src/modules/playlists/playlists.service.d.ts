import { DatabaseService } from '../database/database.service';
import { StorageService } from '../storage/storage.service';
import { Playlist } from './entities/playlist.entity';
import { CreatePlaylistDto } from './dto/create-playlist.dto';
export declare class PlaylistsService {
    private databaseService;
    private storageService;
    private readonly logger;
    constructor(databaseService: DatabaseService, storageService: StorageService);
    private mapToPlaylist;
    create(userId: string, createPlaylistDto: CreatePlaylistDto): Promise<Playlist | null>;
    private addTracksToPlaylist;
    findAll(userId: string): Promise<Playlist[]>;
    findOne(id: string): Promise<Playlist | null>;
    update(id: string, updatePlaylistDto: CreatePlaylistDto): Promise<Playlist | null>;
    delete(id: string): Promise<boolean>;
    addSong(playlistId: string, songId: string): Promise<Playlist | null>;
    removeSong(playlistId: string, songId: string): Promise<Playlist | null>;
}
