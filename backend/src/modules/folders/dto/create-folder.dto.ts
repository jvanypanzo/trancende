import { InputType, Field } from '@nestjs/graphql';
import { IsString, IsOptional, IsUUID, IsInt, IsPositive } from 'class-validator';

@InputType()
export class CreateFolderDto {
  @Field()
  @IsString()
  name: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  description?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsUUID()
  parentFolderId?: string;

  @Field({ nullable: true })
  @IsOptional()
  imageUrl?: string;
}

@InputType()
export class UpdateFolderDto {
  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  name?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  description?: string;

  @Field({ nullable: true })
  @IsOptional()
  imageUrl?: string;
}

@InputType()
export class AddPlaylistToFolderDto {
  @Field()
  @IsUUID()
  playlistId: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsInt()
  @IsPositive()
  position?: number;
}

@InputType()
export class RemovePlaylistFromFolderDto {
  @Field()
  @IsUUID()
  playlistId: string;
}
