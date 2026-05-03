import { ObjectType, Field } from '@nestjs/graphql';

@ObjectType()
export class ChatRoom {
  @Field()
  id: string;

  @Field()
  name: string;

  @Field({ nullable: true })
  description?: string;

  @Field(() => [String])
  participantIds: string[];

  @Field()
  createdAt: Date;

  @Field()
  updatedAt: Date;
}
