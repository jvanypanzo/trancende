import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { DatabaseModule } from '../database/database.module';
import { StorageModule } from '../storage/storage.module';
import { JwtAuthGuard } from '@common/guards/jwt-auth.guard';
import { PlaylistsService } from './playlists.service';
import { PlaylistsResolver } from './playlists.resolver';

@Module({
  imports: [
    DatabaseModule,
    StorageModule,
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: async (configService: ConfigService) => ({
        secret: configService.get<string>('JWT_SECRET') || 'your-secret-key',
        signOptions: {
          expiresIn: configService.get<string>('JWT_EXPIRES_IN') || '24h',
        },
      }),
    }),
  ],
  providers: [PlaylistsService, PlaylistsResolver, JwtAuthGuard],
  exports: [PlaylistsService],
})
export class PlaylistsModule {}
