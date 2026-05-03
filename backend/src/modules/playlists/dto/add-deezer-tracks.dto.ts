import { InputType, Field } from '@nestjs/graphql';
import { IsString, IsArray, ValidateNested, IsNumber, IsOptional } from 'class-validator';
import { Type } from 'class-transformer';

@InputType()
export class DeezerTrackInputDto {
  @Field()
  @IsString()
  id: string;

  @Field()
  @IsString()
  title: string;

  @Field()
  @IsString()
  artist: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  albumName?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsNumber()
  durationSeconds?: number;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  imageUrl?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  externalUrl?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  audioUrl?: string;

  @Field()
  @IsString()
  source: string; // 'deezer'
}

@InputType()
export class AddDeezerTracksDto {
  @Field()
  @IsString()
  playlistId: string;

  @Field(() => [DeezerTrackInputDto])
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => DeezerTrackInputDto)
  tracks: DeezerTrackInputDto[];
}
