export declare class TrackInputDto {
    id?: string;
    externalId?: string;
    title?: string;
    artist?: string;
    albumName?: string;
    imageUrl?: string;
    durationSeconds?: number;
    externalUrl?: string;
    audioUrl?: string;
    source?: string;
}
export declare class CreatePlaylistDto {
    title: string;
    description?: string;
    colorGradient?: string;
    imageUrl?: string;
    isPublic?: boolean;
    tracks?: TrackInputDto[];
}
export declare class UpdatePlaylistDto {
    title?: string;
    description?: string;
    colorGradient?: string;
    imageUrl?: string;
    isPublic?: boolean;
    isCollaborative?: boolean;
}
export declare class AddSongToPlaylistDto {
    songId: string;
    position?: number;
}
export declare class RemoveSongFromPlaylistDto {
    songId: string;
}
