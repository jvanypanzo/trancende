import { SongsService } from './songs.service';
import { User } from '@common/types';
import { DatabaseService } from '../database/database.service';
export declare class SongsController {
    private readonly songsService;
    private readonly databaseService;
    constructor(songsService: SongsService, databaseService: DatabaseService);
    uploadSong(files: {
        file?: Express.Multer.File[];
        cover?: Express.Multer.File[];
    }, body: any, user: User): Promise<import("./entities/song.entity").Song>;
}
