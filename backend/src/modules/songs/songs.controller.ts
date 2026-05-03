import {
  Controller,
  Post,
  UseInterceptors,
  UploadedFile,
  Body,
  UseGuards,
  BadRequestException,
  UploadedFiles,
} from '@nestjs/common';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import { SongsService } from './songs.service';
import { JwtAuthGuard } from '@common/guards/jwt-auth.guard';
import { CurrentUser } from '@common/decorators/current-user.decorator';
import { User } from '@common/types';
import { v4 as uuidv4 } from 'uuid';
import { DatabaseService } from '../database/database.service';

@Controller('songs')
export class SongsController {
  constructor(
    private readonly songsService: SongsService,
    private readonly databaseService: DatabaseService,
  ) {}

  @Post('upload')
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(FileFieldsInterceptor([
    { name: 'file', maxCount: 1 },
    { name: 'cover', maxCount: 1 },
  ]))
  async uploadSong(
    @UploadedFiles() files: { file?: Express.Multer.File[], cover?: Express.Multer.File[] },
    @Body() body: any,
    @CurrentUser() user: User,
  ) {
    const file = files.file?.[0];
    const cover = files.cover?.[0];

    if (!file) {
      throw new BadRequestException('Audio file is required');
    }

    const supabase = this.databaseService.getClient();
    const { data: dbUser } = await supabase
      .from('users')
      .select('role')
      .eq('id', user.id)
      .single();

    if (dbUser?.role !== 'admin') {
      throw new BadRequestException('Only admins can upload songs');
    }

    const { title, artist, album, genre, year, duration_ms } = body;

    if (!title || !artist) {
      throw new BadRequestException('Title and Artist are required');
    }

    // 1. Upload to Supabase Storage
    const fileExt = file.originalname.split('.').pop();
    const fileName = `${uuidv4()}.${fileExt}`;
    const filePath = `uploads/${fileName}`;

    try {
      const bucket = process.env.SUPABASE_BUCKET_MUSICS || 'musics';
      const fileUrl = await this.databaseService.uploadFile(
        bucket, // bucket name
        filePath,
        file.buffer,
        file.mimetype,
      );

      // 1.5 Upload Cover Image to Supabase Storage
      let imageUrl: string | undefined = undefined;
      if (cover) {
        const coverExt = cover.originalname.split('.').pop();
        const coverName = `${uuidv4()}.${coverExt}`;
        const coverPath = `covers/${coverName}`;
        const imagesBucket = process.env.SUPABASE_BUCKET_IMAGES || 'images';
        
        imageUrl = await this.databaseService.uploadFile(
          imagesBucket,
          coverPath,
          cover.buffer,
          cover.mimetype,
        );
      }

      // 2. Create song entry in database
      const createSongDto = {
        title,
        artist,
        album: album || undefined,
        genre: genre || undefined,
        year: year ? parseInt(year, 10) : undefined,
        duration_ms: duration_ms ? parseInt(duration_ms, 10) : undefined,
        fileUrl,
        imageUrl,
        uploaderId: user.id,
      };

      const newSong = await this.songsService.create(createSongDto);

      return newSong;
    } catch (error: any) {
      throw new BadRequestException(`Failed to upload song: ${error.message}`);
    }
  }
}
