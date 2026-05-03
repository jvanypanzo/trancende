import { DatabaseService } from '../database/database.service';
import { Folder } from './entities/folder.entity';
import { CreateFolderDto, UpdateFolderDto, AddPlaylistToFolderDto } from './dto/create-folder.dto';
export declare class FoldersService {
    private databaseService;
    constructor(databaseService: DatabaseService);
    create(userId: string, createFolderDto: CreateFolderDto): Promise<Folder>;
    findAll(userId: string): Promise<Folder[]>;
    findOne(id: string): Promise<Folder>;
    findByParent(parentFolderId: string): Promise<Folder[]>;
    update(id: string, updateFolderDto: UpdateFolderDto): Promise<Folder>;
    delete(id: string): Promise<boolean>;
    addPlaylistToFolder(folderId: string, dto: AddPlaylistToFolderDto): Promise<void>;
    removePlaylistFromFolder(folderId: string, playlistId: string): Promise<boolean>;
    getPlaylistsInFolder(folderId: string): Promise<any[]>;
}
