import { Resolver, Query, Mutation, Args } from '@nestjs/graphql';
import { UseGuards, Logger } from '@nestjs/common';
import { PlaylistsService } from './playlists.service';
import { Playlist } from './entities/playlist.entity';
import { CreatePlaylistDto } from './dto/create-playlist.dto';
import { CurrentUser } from '@common/decorators/current-user.decorator';
import { User } from '@common/types';
import { JwtAuthGuard } from '@common/guards/jwt-auth.guard';

@Resolver(() => Playlist)
export class PlaylistsResolver {
  private readonly logger = new Logger(PlaylistsResolver.name);

  constructor(private playlistsService: PlaylistsService) {}

  @Query(() => [Playlist])
  @UseGuards(JwtAuthGuard)
  async playlists(@CurrentUser() user: User): Promise<Playlist[]> {
    return this.playlistsService.findAll(user.id);
  }

  @Query(() => Playlist, { nullable: true })
  async playlist(@Args('id') id: string): Promise<Playlist | null> {
    return this.playlistsService.findOne(id);
  }

  @Mutation(() => Playlist, { nullable: true })
  @UseGuards(JwtAuthGuard)
  async createPlaylist(
    @Args('createPlaylistDto') createPlaylistDto: CreatePlaylistDto,
    @CurrentUser() user: User,
  ): Promise<Playlist | null> {
    this.logger.log(`[createPlaylist] Received DTO:`, {
      title: createPlaylistDto.title,
      description: createPlaylistDto.description,
      colorGradient: createPlaylistDto.colorGradient,
      hasImageUrl: !!createPlaylistDto.imageUrl,
      imageUrlLength: createPlaylistDto.imageUrl?.length || 0,
      tracksCount: createPlaylistDto.tracks?.length || 0,
    });
    return this.playlistsService.create(user.id, createPlaylistDto);
  }

  @Mutation(() => Playlist, { nullable: true })
  async updatePlaylist(
    @Args('id') id: string,
    @Args('updatePlaylistDto') updatePlaylistDto: CreatePlaylistDto,
  ): Promise<Playlist | null> {
    return this.playlistsService.update(id, updatePlaylistDto);
  }

  @Mutation(() => Boolean)
  async deletePlaylist(@Args('id') id: string): Promise<boolean> {
    return this.playlistsService.delete(id);
  }

  @Mutation(() => Playlist, { nullable: true })
  async addSongToPlaylist(
    @Args('playlistId') playlistId: string,
    @Args('songId') songId: string,
  ): Promise<Playlist | null> {
    return this.playlistsService.addSong(playlistId, songId);
  }

  @Mutation(() => Playlist, { nullable: true })
  async removeSongFromPlaylist(
    @Args('playlistId') playlistId: string,
    @Args('songId') songId: string,
  ): Promise<Playlist | null> {
    return this.playlistsService.removeSong(playlistId, songId);
  }
}
