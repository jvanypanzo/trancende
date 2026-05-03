import { Module } from '@nestjs/common';
import { ExternalPlaylistsResolver } from './external-playlists.resolver';
import { DeezerService } from './deezer.service';

@Module({
  providers: [ExternalPlaylistsResolver, DeezerService],
  exports: [DeezerService],
})
export class ExternalPlaylistsModule {}
