import { Injectable } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import { DatabaseService } from '../database/database.service';
import { Song } from './entities/song.entity';
import { CreateSongDto } from './dto/create-song.dto';

@Injectable()
export class SongsService {
  constructor(private databaseService: DatabaseService) {}

  async create(createSongDto: CreateSongDto): Promise<Song> {
    const dataToInsert = { ...createSongDto } as any;
    
    if (dataToInsert.fileUrl !== undefined) {
      dataToInsert.audio_url = dataToInsert.fileUrl;
      delete dataToInsert.fileUrl;
    }
    
    if (dataToInsert.imageUrl !== undefined) {
      dataToInsert.image_url = dataToInsert.imageUrl;
      delete dataToInsert.imageUrl;
    }
    
    if (dataToInsert.uploaderId !== undefined) {
      dataToInsert.uploader_id = dataToInsert.uploaderId;
      delete dataToInsert.uploaderId;
    }

    return this.databaseService.insert('songs', dataToInsert);
  }

  async findAll(): Promise<Song[]> {
    return this.databaseService.query('songs');
  }

  async findOne(id: string): Promise<Song> {
    return this.databaseService.queryOne('songs', id);
  }

  async update(id: string, updateSongDto: CreateSongDto): Promise<Song> {
    return this.databaseService.update('songs', id, updateSongDto);
  }

  async delete(id: string): Promise<boolean> {
    return this.databaseService.delete('songs', id);
  }

  async search(query: string): Promise<Song[]> {
    return this.databaseService.query('songs', {
      where: {
        title: { ilike: `%${query}%` },
      },
    });
  }

  async likeSong(
    userId: string,
    songId: string,
    externalData?: {
      externalId?: string;
      externalSource?: string;
      title?: string;
      artist?: string;
      album?: string;
      imageUrl?: string;
      duration_ms?: number;
    }
  ): Promise<boolean> {
    const client = this.databaseService.getClient();

    try {
      let actualSongId = songId;

      // Se é uma música externa, buscar ou criar
      if (externalData?.externalId) {
        // Buscar música existente pelo external_id
        const { data: existing } = await client
          .from('songs')
          .select('id')
          .eq('external_id', externalData.externalId)
          .eq('external_source', externalData.externalSource || 'deezer')
          .maybeSingle();

        if (existing) {
          actualSongId = existing.id;
        } else {
          // Gerar novo UUID para a música
          actualSongId = uuidv4();

          const { error: createError } = await client
            .from('songs')
            .insert({
              id: actualSongId,
              title: externalData.title || 'Unknown',
              artist: externalData.artist || 'Unknown',
              album: externalData.album || null,
              image_url: externalData.imageUrl || null,
              duration_ms: externalData.duration_ms || 0,
              external_id: externalData.externalId,
              external_source: externalData.externalSource || 'deezer',
              is_public: true,
              plays: 0,
            });

          if (createError) {
            console.error('[SongsService] Error creating external song:', createError);
            throw createError;
          }
        }
      }

      // Fazer o like
      const { error } = await client
        .from('song_likes')
        .upsert(
          { user_id: userId, song_id: actualSongId },
          { onConflict: 'user_id,song_id' }
        );

      if (error) throw new Error(`Like error: ${error.message}`);
      return true;
    } catch (error: any) {
      console.error('[SongsService] likeSong error:', error);
      throw new Error(`Like error: ${error.message}`);
    }
  }

  async unlikeSong(userId: string, songId: string): Promise<boolean> {
    const client = this.databaseService.getClient();
    const { error } = await client
      .from('song_likes')
      .delete()
      .eq('user_id', userId)
      .eq('song_id', songId);
    if (error) throw new Error(`Unlike error: ${error.message}`);
    return true;
  }

  async likedSongIds(userId: string): Promise<string[]> {
    const client = this.databaseService.getClient();
    const { data, error } = await client
      .from('song_likes')
      .select('song_id')
      .eq('user_id', userId);
    if (error) throw new Error(`Liked songs error: ${error.message}`);
    return (data || []).map((r: any) => r.song_id);
  }

  async likedSongs(userId: string): Promise<Song[]> {
    const client = this.databaseService.getClient();
    const { data, error } = await client
      .from('song_likes')
      .select('songs(*)')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
    if (error) throw new Error(`Liked songs error: ${error.message}`);
    return (data || []).map((r: any) => {
      const s = r.songs;
      return {
        id: s.id,
        title: s.title,
        artist: s.artist,
        album: s.album || '',
        genre: s.genre,
        duration_ms: s.duration_ms,
        year: s.year,
        imageUrl: s.image_url,
        fileUrl: s.file_url,
        plays: s.plays || 0,
        uploaderId: s.uploader_id,
        isPublic: s.is_public ?? false,
        externalId: s.external_id,
        externalSource: s.external_source,
        audioUrl: s.audio_url,
        createdAt: new Date(s.created_at),
        updatedAt: new Date(s.updated_at),
      } as Song;
    });
  }

  async recentUploads(limit: number = 12): Promise<Song[]> {
    const client = this.databaseService.getClient();
    
    // Get songs from the last 7 days
    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
    const oneWeekAgoISO = oneWeekAgo.toISOString();
    
    const { data, error } = await client
      .from('songs')
      .select('*')
      .eq('external_source', 'internal')
      .gte('created_at', oneWeekAgoISO)
      .order('created_at', { ascending: false })
      .limit(limit);
    
    if (error) throw new Error(`Recent uploads error: ${error.message}`);
    
    return (data || []).map((s: any) => ({
      id: s.id,
      title: s.title,
      artist: s.artist,
      album: s.album || '',
      genre: s.genre,
      duration_ms: s.duration_ms,
      year: s.year,
      imageUrl: s.image_url,
      fileUrl: s.file_url,
      plays: s.plays || 0,
      uploaderId: s.uploader_id,
      isPublic: s.is_public ?? false,
      externalId: s.external_id,
      externalSource: s.external_source,
      audioUrl: s.audio_url,
      createdAt: new Date(s.created_at),
      updatedAt: new Date(s.updated_at),
    } as Song));
  }
}
