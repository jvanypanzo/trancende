export declare class CreateFolderDto {
    name: string;
    description?: string;
    parentFolderId?: string;
    imageUrl?: string;
}
export declare class UpdateFolderDto {
    name?: string;
    description?: string;
    imageUrl?: string;
}
export declare class AddPlaylistToFolderDto {
    playlistId: string;
    position?: number;
}
export declare class RemovePlaylistFromFolderDto {
    playlistId: string;
}
