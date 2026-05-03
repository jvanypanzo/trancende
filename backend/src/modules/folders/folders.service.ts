import { Injectable, BadRequestException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { Folder } from './entities/folder.entity';
import { CreateFolderDto, UpdateFolderDto, AddPlaylistToFolderDto } from './dto/create-folder.dto';

@Injectable()
export class FoldersService {
  constructor(private databaseService: DatabaseService) {}

  async create(userId: string, createFolderDto: CreateFolderDto): Promise<Folder> {
    if (!userId) {
      throw new BadRequestException('User ID is required');
    }

    return this.databaseService.insert('folders', {
      ...createFolderDto,
      owner_id: userId,
    });
  }

  async findAll(userId: string): Promise<Folder[]> {
    return this.databaseService.query('folders', { owner_id: userId });
  }

  async findOne(id: string): Promise<Folder> {
    return this.databaseService.queryOne('folders', id);
  }

  async findByParent(parentFolderId: string): Promise<Folder[]> {
    return this.databaseService.query('folders', {
      parent_folder_id: parentFolderId,
    });
  }

  async update(id: string, updateFolderDto: UpdateFolderDto): Promise<Folder> {
    return this.databaseService.update('folders', id, updateFolderDto);
  }

  async delete(id: string): Promise<boolean> {
    return this.databaseService.delete('folders', id);
  }

  async addPlaylistToFolder(folderId: string, dto: AddPlaylistToFolderDto): Promise<void> {
    const position = dto.position || 1;

    await this.databaseService.insert('folder_playlists', {
      folder_id: folderId,
      playlist_id: dto.playlistId,
      position,
    });
  }

  async removePlaylistFromFolder(folderId: string, playlistId: string): Promise<boolean> {
    try {
      // Use WHERE clause for composite key deletion
      await this.databaseService.query(
        `DELETE FROM public.folder_playlists 
         WHERE folder_id = $1 AND playlist_id = $2`,
        [folderId, playlistId],
      );
      return true;
    } catch (error) {
      console.error('Error removing playlist from folder:', error);
      return false;
    }
  }

  async getPlaylistsInFolder(folderId: string): Promise<any[]> {
    return this.databaseService.query(
      `
      select p.* from public.playlists p
      join public.folder_playlists fp on p.id = fp.playlist_id
      where fp.folder_id = $1
      order by fp.position asc
      `,
      [folderId],
    );
  }
}
