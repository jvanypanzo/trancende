import { Resolver, Query, Args, Int } from '@nestjs/graphql';
import { ExternalPlaylist, ExternalTrack } from './entities/external-playlist.entity';
import { DeezerService } from './deezer.service';

@Resolver(() => ExternalPlaylist)
export class ExternalPlaylistsResolver {
  constructor(private deezerService: DeezerService) {}

  @Query(() => [ExternalPlaylist])
  async searchDeezerPlaylists(
    @Args('query') query: string,
    @Args('limit', { type: () => Int, nullable: true }) limit?: number,
  ): Promise<ExternalPlaylist[]> {
    return this.deezerService.searchPlaylists(query, limit || 10);
  }

  @Query(() => ExternalPlaylist, { nullable: true })
  async getDeezerPlaylistDetails(@Args('playlistId') playlistId: string): Promise<ExternalPlaylist> {
    return this.deezerService.getPlaylistDetails(playlistId);
  }

  @Query(() => [ExternalPlaylist])
  async getTrendingDeezerPlaylists(
    @Args('limit', { type: () => Int, nullable: true }) limit?: number,
  ): Promise<ExternalPlaylist[]> {
    return this.deezerService.getTrendingPlaylists(limit || 20);
  }

  @Query(() => [ExternalTrack])
  async searchDeezerTracks(
    @Args('query') query: string,
    @Args('limit', { type: () => Int, nullable: true }) limit?: number,
  ): Promise<ExternalTrack[]> {
    return this.deezerService.searchTracks(query, limit || 20);
  }

  @Query(() => String, { description: 'Get artist details from Deezer' })
  async getDeezerArtistDetails(@Args('artistName') artistName: string): Promise<string> {
    const artist = await this.deezerService.getArtistDetails(artistName);
    return JSON.stringify(artist);
  }

  @Query(() => String, { description: 'Get trending artists from Deezer chart' })
  async getTrendingDeezerArtists(
    @Args('limit', { type: () => Int, nullable: true }) limit?: number,
  ): Promise<string> {
    const artists = await this.deezerService.getTrendingArtists(limit || 6);
    return JSON.stringify(artists);
  }
}
