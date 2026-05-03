import { Resolver, Query, Mutation, Args } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { SongsService } from './songs.service';
import { Song } from './entities/song.entity';
import { CreateSongDto } from './dto/create-song.dto';
import { CurrentUser } from '@common/decorators/current-user.decorator';
import { User } from '@common/types';
import { JwtAuthGuard } from '@common/guards/jwt-auth.guard';

@Resolver(() => Song)
export class SongsResolver {
  constructor(private songsService: SongsService) {}

  @Query(() => [Song])
  async songs(): Promise<Song[]> {
    return this.songsService.findAll();
  }

  @Query(() => Song, { nullable: true })
  async song(@Args('id') id: string): Promise<Song> {
    return this.songsService.findOne(id);
  }

  @Query(() => [Song])
  async searchSongs(@Args('query') query: string): Promise<Song[]> {
    return this.songsService.search(query);
  }

  @Query(() => [Song])
  async recentUploads(
    @Args('limit', { defaultValue: 12 }) limit: number
  ): Promise<Song[]> {
    return this.songsService.recentUploads(limit);
  }

  @Mutation(() => Song)
  async createSong(
    @Args('createSongDto') createSongDto: CreateSongDto,
  ): Promise<Song> {
    return this.songsService.create(createSongDto);
  }

  @Mutation(() => Song)
  async updateSong(
    @Args('id') id: string,
    @Args('updateSongDto') updateSongDto: CreateSongDto,
  ): Promise<Song> {
    return this.songsService.update(id, updateSongDto);
  }

  @Mutation(() => Boolean)
  async deleteSong(@Args('id') id: string): Promise<boolean> {
    return this.songsService.delete(id);
  }

  @Query(() => [String])
  @UseGuards(JwtAuthGuard)
  async likedSongIds(@CurrentUser() user: User): Promise<string[]> {
    return this.songsService.likedSongIds(user.id);
  }

  @Query(() => [Song])
  @UseGuards(JwtAuthGuard)
  async likedSongs(@CurrentUser() user: User): Promise<Song[]> {
    return this.songsService.likedSongs(user.id);
  }

  @Mutation(() => Boolean)
  @UseGuards(JwtAuthGuard)
  async likeSong(
    @Args('songId') songId: string,
    @Args('externalId', { nullable: true }) externalId?: string,
    @Args('externalSource', { nullable: true }) externalSource?: string,
    @Args('title', { nullable: true }) title?: string,
    @Args('artist', { nullable: true }) artist?: string,
    @Args('album', { nullable: true }) album?: string,
    @Args('imageUrl', { nullable: true }) imageUrl?: string,
    @Args('duration_ms', { nullable: true }) duration_ms?: number,
    @CurrentUser() user?: User,
  ): Promise<boolean> {
    if (!user) return false;
    
    return this.songsService.likeSong(user.id, songId, {
      externalId,
      externalSource,
      title,
      artist,
      album,
      imageUrl,
      duration_ms,
    });
  }

  @Mutation(() => Boolean)
  @UseGuards(JwtAuthGuard)
  async unlikeSong(
    @Args('songId') songId: string,
    @CurrentUser() user: User,
  ): Promise<boolean> {
    return this.songsService.unlikeSong(user.id, songId);
  }
}
