export declare class Folder {
    id: string;
    ownerId: string;
    name: string;
    description?: string;
    imageUrl?: string;
    isPublic: boolean;
    playlistsCount: number;
    parentFolderId?: string;
    createdAt: Date;
    updatedAt: Date;
}
