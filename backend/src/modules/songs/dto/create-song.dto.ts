import { InputType, Field } from '@nestjs/graphql';
import { IsString, IsOptional, IsInt, IsPositive } from 'class-validator';

@InputType()
export class CreateSongDto {
  @Field()
  @IsString()
  title: string;

  @Field()
  @IsString()
  artist: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  album?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsInt()
  @IsPositive()
  duration_ms?: number;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  genre?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsInt()
  year?: number;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  imageUrl?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  fileUrl?: string;
}

@InputType()
export class UpdateSongDto {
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
  album?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsInt()
  @IsPositive()
  duration_ms?: number;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  genre?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsInt()
  year?: number;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  imageUrl?: string;
}

@InputType()
export class SearchSongsDto {
  @Field()
  @IsString()
  query: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  genre?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsInt()
  year?: number;
}
