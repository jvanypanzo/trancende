import { InputType, Field } from '@nestjs/graphql';
import { IsString } from 'class-validator';

@InputType()
export class CreateMessageDto {
  @Field()
  @IsString()
  content: string;

  @Field(() => [String], { nullable: true })
  attachments?: string[];
}
