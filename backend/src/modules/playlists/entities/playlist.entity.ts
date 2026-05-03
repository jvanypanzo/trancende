import { ObjectType, Field, Int } from '@nestjs/graphql';
import { Song } from '@modules/songs/entities/song.entity';

@ObjectType()
export class Playlist {
  @Field()
  id: string;

  @Field()
  title: string;

  @Field({ nullable: true })
  description?: string;

  @Field()
  ownerId: string;

  @Field({ nullable: true })
  imageUrl?: string;

  @Field({ nullable: true })
  backgroundImageUrl?: string;

  @Field({ nullable: true })
  colorGradient?: string; // Tailwind color class

  @Field()
  isPublic: boolean;

  @Field()
  isCollaborative: boolean;

  @Field(() => Int)
  songsCount: number;

  @Field(() => Int)
  likesCount: number;

  @Field(() => [Song], { nullable: true })
  songs?: Song[];

  @Field()
  createdAt: Date;

  @Field()
  updatedAt: Date;
}
