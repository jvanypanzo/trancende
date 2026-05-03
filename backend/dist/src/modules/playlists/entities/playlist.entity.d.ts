import { Song } from '@modules/songs/entities/song.entity';
export declare class Playlist {
    id: string;
    title: string;
    description?: string;
    ownerId: string;
    imageUrl?: string;
    backgroundImageUrl?: string;
    colorGradient?: string;
    isPublic: boolean;
    isCollaborative: boolean;
    songsCount: number;
    likesCount: number;
    songs?: Song[];
    createdAt: Date;
    updatedAt: Date;
}
