import { ObjectType, Field, Int } from '@nestjs/graphql';
import { Playlist } from '@modules/playlists/entities/playlist.entity';

@ObjectType()
export class Folder {
  @Field()
  id: string;

  @Field()
  ownerId: string;

  @Field()
  name: string;

  @Field({ nullable: true })
  description?: string;

  @Field({ nullable: true })
  imageUrl?: string;

  @Field()
  isPublic: boolean;

  @Field(() => Int)
  playlistsCount: number;

  @Field({ nullable: true })
  parentFolderId?: string;

  @Field()
  createdAt: Date;

  @Field()
  updatedAt: Date;
}
