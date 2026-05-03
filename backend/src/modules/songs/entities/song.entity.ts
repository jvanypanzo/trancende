import { ObjectType, Field, Int } from '@nestjs/graphql';

@ObjectType()
export class Song {
  @Field()
  id: string;

  @Field()
  title: string;

  @Field()
  artist: string;

  @Field({ nullable: true })
  album?: string;

  @Field({ nullable: true })
  genre?: string;

  @Field(() => Int, { nullable: true })
  duration_ms?: number;

  @Field(() => Int, { nullable: true })
  year?: number;

  @Field({ nullable: true })
  imageUrl?: string;

  @Field({ nullable: true })
  fileUrl?: string;

  @Field(() => Int)
  plays: number;

  @Field({ nullable: true })
  uploaderId?: string;

  @Field()
  isPublic: boolean;

  @Field({ nullable: true })
  externalId?: string; // For Deezer tracks

  @Field({ nullable: true })
  externalSource?: string; // 'internal', 'deezer'

  @Field({ nullable: true })
  audioUrl?: string;

  @Field()
  createdAt: Date;

  @Field()
  updatedAt: Date;
}
