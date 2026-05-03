import { Injectable, Logger } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { StorageService } from '../storage/storage.service';
import { Playlist } from './entities/playlist.entity';
import { CreatePlaylistDto, TrackInputDto } from './dto/create-playlist.dto';

@Injectable()
export class PlaylistsService {
  private readonly logger = new Logger(PlaylistsService.name);

  constructor(
    private databaseService: DatabaseService,
    private storageService: StorageService,
  ) {}

  private mapToPlaylist(row: any): Playlist | null {
    if (!row) return null;
    
    const playlist = new Playlist();
    playlist.id = row.id;
    playlist.title = row.title;
    playlist.description = row.description;
    playlist.ownerId = row.owner_id;
    playlist.imageUrl = row.image_url;
    playlist.backgroundImageUrl = row.background_image_url;
    playlist.colorGradient = row.color_gradient;
    playlist.isPublic = row.is_public;
    playlist.isCollaborative = row.is_collaborative;
    playlist.songsCount = row.songs_count || 0;
    playlist.likesCount = row.likes_count || 0;
    playlist.createdAt = new Date(row.created_at);
    playlist.updatedAt = new Date(row.updated_at);
    
    if (row.playlist_songs) {
      const sorted = [...row.playlist_songs].sort((a: any, b: any) => a.position - b.position);
      playlist.songs = sorted.map((ps: any) => {
        const songRow = ps.songs;
        return {
          id: songRow.id,
          title: songRow.title,
          artist: songRow.artist,
          album: songRow.album,
          genre: songRow.genre,
          duration_ms: songRow.duration_ms,
          year: songRow.year,
          imageUrl: songRow.image_url,
          fileUrl: songRow.file_url,
          plays: songRow.plays || 0,
          uploaderId: songRow.uploader_id,
          isPublic: songRow.is_public,
          externalId: songRow.external_id,
          externalSource: songRow.external_source,
          audioUrl: songRow.audio_url,
          createdAt: new Date(songRow.created_at),
          updatedAt: new Date(songRow.updated_at),
        };
      });
    }

    return playlist;
  }

  async create(userId: string, createPlaylistDto: CreatePlaylistDto): Promise<Playlist | null> {
    const { tracks, ...playlistData } = createPlaylistDto;

    let imageUrl = playlistData.imageUrl;

    // Create the playlist first to get ID
    const playlist = await this.databaseService.insert('playlists', {
      title: playlistData.title,
      description: playlistData.description,
      color_gradient: playlistData.colorGradient,
      image_url: null, // Will update after image upload if provided
      is_public: playlistData.isPublic ?? false,
      owner_id: userId,
    });

    // Upload image if provided (base64 string)
    if (imageUrl && imageUrl.startsWith('data:')) {
      try {
        this.logger.log(`[Playlist ${playlist.id}] Uploading image...`);
        // Extract base64 data
        const base64Parts = imageUrl.split(',');
        const base64Data = base64Parts[1];
        
        if (!base64Data) {
          throw new Error('No base64 data found in image URL');
        }

        this.logger.log(`[Playlist ${playlist.id}] Base64 data length: ${base64Data.length}`);
        
        const imageBuffer = Buffer.from(base64Data, 'base64');
        this.logger.log(`[Playlist ${playlist.id}] Buffer created, size: ${imageBuffer.length} bytes`);
        
        imageUrl = await this.storageService.uploadPlaylistImage(playlist.id, imageBuffer, userId);
        this.logger.log(`[Playlist ${playlist.id}] Image uploaded successfully: ${imageUrl}`);

        // Update playlist with image URL
        await this.databaseService.update('playlists', playlist.id, {
          image_url: imageUrl,
        });
        playlist.image_url = imageUrl;
      } catch (error) {
        this.logger.error(`[Playlist ${playlist.id}] Failed to upload image:`, error);
        // Continue without image
      }
    } else {
      this.logger.log(`[Playlist ${playlist.id}] No image provided or not base64 format`);
    }

    // Add tracks if provided
    if (tracks && tracks.length > 0) {
      await this.addTracksToPlaylist(playlist.id, tracks, userId);
    }

    return this.findOne(playlist.id);
  }

  private async addTracksToPlaylist(
    playlistId: string,
    tracks: TrackInputDto[],
    userId: string,
  ): Promise<void> {
    for (let position = 0; position < tracks.length; position++) {
      const track = tracks[position];
      let songId: string;

      if (track.id) {
        // Internal song
        songId = track.id;
      } else if (track.externalId && track.source === 'deezer') {
        // Create external song entry for Deezer track
        const externalSong = await this.databaseService.insert('songs', {
          title: track.title || 'Unknown Track',
          artist: track.artist || 'Unknown Artist',
          duration_ms: (track.durationSeconds || 0) * 1000,
          image_url: track.imageUrl || null,
          external_id: track.externalId,
          external_source: 'deezer',
          audio_url: track.audioUrl || null,
          plays: 0,
          is_public: false,
        });
        songId = externalSong.id;
      } else {
        continue; // Skip tracks without proper identification
      }

      // Add to playlist_songs
      await this.databaseService.insert('playlist_songs', {
        playlist_id: playlistId,
        song_id: songId,
        position: position + 1,
        added_by_id: userId,
      });
    }
  }

  async findAll(userId: string): Promise<Playlist[]> {
    const { data, error } = await this.databaseService.getClient()
      .from('playlists')
      .select('*, playlist_songs(position, songs(*))')
      .eq('owner_id', userId);

    if (error || !data) return [];
    return data.map(row => this.mapToPlaylist(row)).filter((p): p is Playlist => p !== null);
  }

  async findOne(id: string): Promise<Playlist | null> {
    const { data, error } = await this.databaseService.getClient()
      .from('playlists')
      .select('*, playlist_songs(position, songs(*))')
      .eq('id', id)
      .single();

    if (error || !data) return null;
    return this.mapToPlaylist(data);
  }

  async update(id: string, updatePlaylistDto: CreatePlaylistDto): Promise<Playlist | null> {
    const data = await this.databaseService.update('playlists', id, updatePlaylistDto);
    return this.mapToPlaylist(data);
  }

  async delete(id: string): Promise<boolean> {
    return this.databaseService.delete('playlists', id);
  }

  async addSong(playlistId: string, songId: string): Promise<Playlist | null> {
    await this.databaseService.addRelation('playlists', playlistId, 'songs', songId);
    return this.findOne(playlistId);
  }

  async removeSong(playlistId: string, songId: string): Promise<Playlist | null> {
    await this.databaseService.removeRelation('playlists', playlistId, 'songs', songId);
    return this.findOne(playlistId);
  }
}
