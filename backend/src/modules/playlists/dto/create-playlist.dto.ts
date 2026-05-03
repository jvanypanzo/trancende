import { InputType, Field } from '@nestjs/graphql';
import { IsString, IsOptional, IsBoolean, IsArray, ValidateNested, IsUUID } from 'class-validator';
import { Type } from 'class-transformer';

@InputType()
export class TrackInputDto {
  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  id?: string; // For internal songs

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  externalId?: string; // For Deezer tracks

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  title?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  artist?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  albumName?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  imageUrl?: string;

  @Field({ nullable: true })
  @IsOptional()
  durationSeconds?: number;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  externalUrl?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  audioUrl?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  source?: string; // 'internal' or 'deezer'
}

@InputType()
export class CreatePlaylistDto {
  @Field()
  @IsString()
  title: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  description?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  colorGradient?: string; // e.g., 'from-blue-500'

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  imageUrl?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsBoolean()
  isPublic?: boolean;

  @Field(() => [TrackInputDto], { nullable: true })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => TrackInputDto)
  tracks?: TrackInputDto[];
}

@InputType()
export class UpdatePlaylistDto {
  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  title?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  description?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  colorGradient?: string;

  @Field({ nullable: true })
  @IsOptional()
  imageUrl?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsBoolean()
  isPublic?: boolean;

  @Field({ nullable: true })
  @IsOptional()
  @IsBoolean()
  isCollaborative?: boolean;
}

@InputType()
export class AddSongToPlaylistDto {
  @Field()
  @IsUUID()
  songId: string;

  @Field({ nullable: true })
  @IsOptional()
  position?: number;
}

@InputType()
export class RemoveSongFromPlaylistDto {
  @Field()
  @IsUUID()
  songId: string;
}
