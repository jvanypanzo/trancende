import { ObjectType, Field } from '@nestjs/graphql';

@ObjectType()
export class User {
  @Field()
  id: string;

  @Field()
  email: string;

  @Field({ nullable: true })
  username?: string;

  @Field({ nullable: true })
  avatar?: string;

  @Field({ nullable: true, defaultValue: 'user' })
  role?: string;

  @Field()
  createdAt: Date;

  @Field()
  updatedAt: Date;
}
