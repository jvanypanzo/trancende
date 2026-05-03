import { Injectable, HttpException, HttpStatus, BadRequestException } from '@nestjs/common';
import { ExternalPlaylist, ExternalTrack } from './entities/external-playlist.entity';

interface DeezerPlaylist {
  id: string;
  title: string;
  description?: string;
  picture_medium?: string;
  creator?: {
    name: string;
  };
  nb_tracks: number;
  link: string;
}

interface DeezerTrack {
  id: string;
  title: string;
  artist: {
    name: string;
  };
  album: {
    title: string;
    cover_medium?: string;
  };
  duration: number;
  link: string;
  preview?: string;
}

interface DeezerPlaylistResponse {
  id: string;
  title: string;
  description?: string;
  picture_medium?: string;
  creator?: {
    name: string;
  };
  nb_tracks: number;
  link: string;
  tracks?: {
    data: DeezerTrack[];
  };
}

interface DeezerArtist {
  id: string;
  name: string;
  picture_medium?: string;
  picture_big?: string;
  picture?: string;
  nb_album: number;
  nb_fan: number;
  link: string;
  tracklist?: string;
}

type FetchResponse = any;

@Injectable()
export class DeezerService {
  private readonly baseUrl = 'https://api.deezer.com';
  private readonly defaultTimeout = 5000;

  async searchPlaylists(query: string, limit: number = 10): Promise<ExternalPlaylist[]> {
    if (!query || query.trim().length === 0) {
      throw new BadRequestException('Search query cannot be empty');
    }

    try {
      const encodedQuery = encodeURIComponent(query);
      const response = await Promise.race([
        fetch(`${this.baseUrl}/search/playlist?q=${encodedQuery}&limit=${limit}`),
        new Promise((_, reject) =>
          setTimeout(() => reject(new Error('Deezer API timeout')), this.defaultTimeout)
        ),
      ]) as FetchResponse;

      if (!response.ok) {
        if (response.status === 429) {
          throw new HttpException('Deezer API rate limit exceeded', HttpStatus.TOO_MANY_REQUESTS);
        }
        throw new HttpException(
          `Deezer API error: ${response.statusText}`,
          HttpStatus.BAD_GATEWAY,
        );
      }

      const data = await response.json();
      const playlists: DeezerPlaylist[] = data.data || [];

      return playlists.map((playlist) => this.mapDeezerPlaylistToExternal(playlist));
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      throw new HttpException(
        `Failed to search Deezer playlists: ${error instanceof Error ? error.message : 'Unknown error'}`,
        HttpStatus.BAD_GATEWAY,
      );
    }
  }

  async getPlaylistDetails(playlistId: string): Promise<ExternalPlaylist> {
    if (!playlistId || playlistId.trim().length === 0) {
      throw new BadRequestException('Playlist ID cannot be empty');
    }

    try {
      // Fetch playlist info
      const response = await Promise.race([
        fetch(`${this.baseUrl}/playlist/${playlistId}`),
        new Promise((_, reject) =>
          setTimeout(() => reject(new Error('Deezer API timeout')), this.defaultTimeout)
        ),
      ]) as FetchResponse;

      if (!response.ok) {
        if (response.status === 404) {
          throw new HttpException('Playlist not found on Deezer', HttpStatus.NOT_FOUND);
        }
        if (response.status === 429) {
          throw new HttpException('Deezer API rate limit exceeded', HttpStatus.TOO_MANY_REQUESTS);
        }
        throw new HttpException(
          `Deezer API error: ${response.statusText}`,
          HttpStatus.BAD_GATEWAY,
        );
      }

      const playlistData: DeezerPlaylistResponse = await response.json();
      console.log('Playlist data from Deezer:', playlistData);
      
      const externalPlaylist = this.mapDeezerPlaylistToExternal(playlistData);

      // Fetch tracks separately for better reliability
      try {
        const tracksResponse = await Promise.race([
          fetch(`${this.baseUrl}/playlist/${playlistId}/tracks?limit=1000`),
          new Promise((_, reject) =>
            setTimeout(() => reject(new Error('Tracks API timeout')), this.defaultTimeout)
          ),
        ]) as FetchResponse;

        if (tracksResponse.ok) {
          const tracksData = await tracksResponse.json();
          console.log('Tracks data from Deezer:', tracksData);
          
          if (tracksData.data && Array.isArray(tracksData.data)) {
            externalPlaylist.tracks = tracksData.data.map((track) =>
              this.mapDeezerTrackToExternal(track),
            );
          }
        }
      } catch (tracksError) {
        console.error('Failed to fetch tracks:', tracksError);
        // Continue even if tracks fail
      }

      return externalPlaylist;
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      throw new HttpException(
        `Failed to fetch Deezer playlist details: ${error instanceof Error ? error.message : 'Unknown error'}`,
        HttpStatus.BAD_GATEWAY,
      );
    }
  }

  async getTrendingPlaylists(limit: number = 20): Promise<ExternalPlaylist[]> {
    try {
      const response = await Promise.race([
        fetch(`${this.baseUrl}/chart/0/playlists?limit=${limit}`),
        new Promise((_, reject) =>
          setTimeout(() => reject(new Error('Deezer API timeout')), this.defaultTimeout)
        ),
      ]) as FetchResponse;

      if (!response.ok) {
        throw new HttpException(
          `Deezer API error: ${response.statusText}`,
          HttpStatus.BAD_GATEWAY,
        );
      }

      const data = await response.json();
      const playlists: DeezerPlaylist[] = data.data || [];

      return playlists.map((playlist) => this.mapDeezerPlaylistToExternal(playlist));
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      throw new HttpException(
        `Failed to fetch Deezer trending playlists: ${error instanceof Error ? error.message : 'Unknown error'}`,
        HttpStatus.BAD_GATEWAY,
      );
    }
  }

  async searchTracks(query: string, limit: number = 20): Promise<ExternalTrack[]> {
    if (!query || query.trim().length === 0) {
      throw new BadRequestException('Search query cannot be empty');
    }

    try {
      const encodedQuery = encodeURIComponent(query);
      const response = await Promise.race([
        fetch(`${this.baseUrl}/search/track?q=${encodedQuery}&limit=${limit}`),
        new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error('Deezer API timeout')), this.defaultTimeout)
        ),
      ]) as FetchResponse;

      if (!response.ok) {
        if (response.status === 429) {
          throw new HttpException('Deezer API rate limit exceeded', HttpStatus.TOO_MANY_REQUESTS);
        }
        throw new HttpException(
          `Deezer API error: ${response.statusText}`,
          HttpStatus.BAD_GATEWAY,
        );
      }

      const data = await response.json();
      const tracks: DeezerTrack[] = data.data || [];

      return tracks.map((track) => this.mapDeezerTrackToExternal(track));
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      throw new HttpException(
        `Failed to search Deezer tracks: ${error instanceof Error ? error.message : 'Unknown error'}`,
        HttpStatus.BAD_GATEWAY,
      );
    }
  }

  async getTrendingArtists(limit: number = 6): Promise<any[]> {
    try {
      const response = await Promise.race([
        fetch(`${this.baseUrl}/chart/0/artists?limit=${limit}`),
        new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error('Deezer API timeout')), this.defaultTimeout)
        ),
      ]) as FetchResponse;

      if (!response.ok) {
        throw new HttpException(
          `Deezer API error: ${response.statusText}`,
          HttpStatus.BAD_GATEWAY,
        );
      }

      const data = await response.json();
      const artists: DeezerArtist[] = data.data || [];

      return artists.slice(0, limit).map((artist) => ({
        id: String(artist.id),
        name: artist.name,
        picture: artist.picture_big || artist.picture_medium || artist.picture || '',
        fans: artist.nb_fan || 0,
        albums: artist.nb_album || 0,
        link: artist.link || '',
      }));
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      throw new HttpException(
        `Failed to fetch trending artists: ${error instanceof Error ? error.message : 'Unknown error'}`,
        HttpStatus.BAD_GATEWAY,
      );
    }
  }

  async getArtistDetails(artistName: string): Promise<any> {
    if (!artistName || artistName.trim().length === 0) {
      throw new BadRequestException('Artist name cannot be empty');
    }

    try {
      const encodedName = encodeURIComponent(artistName);
      const searchResponse = await Promise.race([
        fetch(`${this.baseUrl}/search/artist?q=${encodedName}&limit=1`),
        new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error('Deezer API timeout')), this.defaultTimeout)
        ),
      ]) as FetchResponse;

      if (!searchResponse.ok) {
        if (searchResponse.status === 429) {
          throw new HttpException('Deezer API rate limit exceeded', HttpStatus.TOO_MANY_REQUESTS);
        }
        throw new HttpException(
          `Deezer API error: ${searchResponse.statusText}`,
          HttpStatus.BAD_GATEWAY,
        );
      }

      const searchData = await searchResponse.json();
      const artists: DeezerArtist[] = searchData.data || [];

      if (artists.length === 0) {
        throw new HttpException('Artist not found', HttpStatus.NOT_FOUND);
      }

      const artist = artists[0];

      // Fetch artist details and top tracks
      const detailsResponse = await Promise.race([
        fetch(`${this.baseUrl}/artist/${artist.id}/top?limit=20`),
        new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error('Deezer API timeout')), this.defaultTimeout)
        ),
      ]) as FetchResponse;

      if (!detailsResponse.ok) {
        throw new HttpException(
          `Failed to fetch artist details: ${detailsResponse.statusText}`,
          HttpStatus.BAD_GATEWAY,
        );
      }

      const detailsData = await detailsResponse.json();
      const topTracks: DeezerTrack[] = detailsData.data || [];

      return {
        id: String(artist.id),
        name: artist.name,
        picture: artist.picture_big || artist.picture_medium || artist.picture || '',
        fans: artist.nb_fan || 0,
        albums: artist.nb_album || 0,
        link: artist.link || '',
        topTracks: topTracks.map((track) => this.mapDeezerTrackToExternal(track)),
      };
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      throw new HttpException(
        `Failed to fetch artist details: ${error instanceof Error ? error.message : 'Unknown error'}`,
        HttpStatus.BAD_GATEWAY,
      );
    }
  }

  private mapDeezerPlaylistToExternal(playlist: DeezerPlaylist | DeezerPlaylistResponse): ExternalPlaylist {
    return {
      id: String(playlist.id || 'unknown'),
      title: playlist.title || 'Untitled Playlist',
      description: playlist.description || '',
      imageUrl: playlist.picture_medium || '',
      author: playlist.creator?.name || 'Unknown Author',
      tracksCount: playlist.nb_tracks || 0,
      source: 'deezer',
      externalUrl: playlist.link || '',
      createdAt: new Date(),
    };
  }

  private mapDeezerTrackToExternal(track: DeezerTrack): ExternalTrack {
    return {
      id: String(track.id || 'unknown'),
      title: track.title || 'Untitled Track',
      artist: track.artist?.name || 'Unknown Artist',
      albumName: track.album?.title || 'Unknown Album',
      imageUrl: track.album?.cover_medium || '',
      durationSeconds: track.duration || 0,
      externalUrl: track.link || '',
      source: 'deezer',
      audioUrl: track.preview || '', // Use Deezer's preview URL for audio playback
    };
  }
}
