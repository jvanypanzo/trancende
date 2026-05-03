import { ObjectType, Field } from '@nestjs/graphql';

@ObjectType()
export class Message {
  @Field()
  id: string;

  @Field()
  roomId: string;

  @Field()
  userId: string;

  @Field()
  content: string;

  @Field(() => [String], { nullable: true })
  attachments?: string[];

  @Field()
  createdAt: Date;

  @Field()
  updatedAt: Date;
}
