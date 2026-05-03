import { ObjectType, Field, Int } from '@nestjs/graphql';

@ObjectType()
export class ExternalTrack {
  @Field()
  id: string;

  @Field()
  title: string;

  @Field()
  artist: string;

  @Field()
  albumName: string;

  @Field({ nullable: true })
  imageUrl?: string;

  @Field({ nullable: true })
  durationSeconds?: number;

  @Field()
  externalUrl: string;

  @Field()
  source: string; // 'deezer', 'spotify', etc.

  @Field({ nullable: true })
  audioUrl?: string; // Preview/streaming URL for audio playback
}

@ObjectType()
export class ExternalPlaylist {
  @Field()
  id: string;

  @Field()
  title: string;

  @Field({ nullable: true })
  description?: string;

  @Field({ nullable: true })
  imageUrl?: string;

  @Field()
  author: string;

  @Field(() => Int)
  tracksCount: number;

  @Field()
  source: string; // 'deezer', 'spotify', etc.

  @Field()
  externalUrl: string;

  @Field(() => [ExternalTrack], { nullable: true })
  tracks?: ExternalTrack[];

  @Field()
  createdAt: Date;
}
