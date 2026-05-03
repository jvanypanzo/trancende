export declare class ExternalTrack {
    id: string;
    title: string;
    artist: string;
    albumName: string;
    imageUrl?: string;
    durationSeconds?: number;
    externalUrl: string;
    source: string;
    audioUrl?: string;
}
export declare class ExternalPlaylist {
    id: string;
    title: string;
    description?: string;
    imageUrl?: string;
    author: string;
    tracksCount: number;
    source: string;
    externalUrl: string;
    tracks?: ExternalTrack[];
    createdAt: Date;
}
