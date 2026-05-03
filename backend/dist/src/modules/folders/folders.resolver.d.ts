import { FoldersService } from './folders.service';
import { Folder } from './entities/folder.entity';
import { CreateFolderDto, UpdateFolderDto, AddPlaylistToFolderDto } from './dto/create-folder.dto';
export declare class FoldersResolver {
    private foldersService;
    constructor(foldersService: FoldersService);
    myFolders(user: any): Promise<Folder[]>;
    folder(id: string): Promise<Folder | null>;
    foldersByParent(parentFolderId: string): Promise<Folder[]>;
    createFolder(user: any, input: CreateFolderDto): Promise<Folder>;
    updateFolder(id: string, input: UpdateFolderDto): Promise<Folder>;
    deleteFolder(id: string): Promise<boolean>;
    addPlaylistToFolder(folderId: string, input: AddPlaylistToFolderDto): Promise<boolean>;
    removePlaylistFromFolder(folderId: string, playlistId: string): Promise<boolean>;
}
