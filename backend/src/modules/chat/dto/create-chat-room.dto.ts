import { InputType, Field } from '@nestjs/graphql';
import { IsString } from 'class-validator';

@InputType()
export class CreateChatRoomDto {
  @Field()
  @IsString()
  targetUserId: string;
}
