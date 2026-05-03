export declare class CreateSongDto {
    title: string;
    artist: string;
    album?: string;
    duration_ms?: number;
    genre?: string;
    year?: number;
    imageUrl?: string;
    fileUrl?: string;
}
export declare class UpdateSongDto {
    title?: string;
    artist?: string;
    album?: string;
    duration_ms?: number;
    genre?: string;
    year?: number;
    imageUrl?: string;
}
export declare class SearchSongsDto {
    query: string;
    genre?: string;
    year?: number;
}
