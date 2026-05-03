import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { DatabaseModule } from '../database/database.module';
import { JwtAuthGuard } from '@common/guards/jwt-auth.guard';
import { SongsService } from './songs.service';
import { SongsResolver } from './songs.resolver';
import { SongsController } from './songs.controller';

@Module({
  imports: [
    DatabaseModule,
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
  controllers: [SongsController],
  providers: [SongsService, SongsResolver, JwtAuthGuard],
  exports: [SongsService],
})
export class SongsModule {}
