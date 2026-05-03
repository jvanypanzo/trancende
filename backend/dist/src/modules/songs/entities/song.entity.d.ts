export declare class Song {
    id: string;
    title: string;
    artist: string;
    album?: string;
    genre?: string;
    duration_ms?: number;
    year?: number;
    imageUrl?: string;
    fileUrl?: string;
    plays: number;
    uploaderId?: string;
    isPublic: boolean;
    externalId?: string;
    externalSource?: string;
    audioUrl?: string;
    createdAt: Date;
    updatedAt: Date;
}
