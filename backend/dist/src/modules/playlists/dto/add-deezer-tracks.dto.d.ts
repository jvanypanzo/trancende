export declare class DeezerTrackInputDto {
    id: string;
    title: string;
    artist: string;
    albumName?: string;
    durationSeconds?: number;
    imageUrl?: string;
    externalUrl?: string;
    audioUrl?: string;
    source: string;
}
export declare class AddDeezerTracksDto {
    playlistId: string;
    tracks: DeezerTrackInputDto[];
}
