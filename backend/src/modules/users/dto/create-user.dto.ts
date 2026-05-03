import { InputType, Field } from '@nestjs/graphql';
import { IsEmail, IsString, IsOptional, MinLength } from 'class-validator';

@InputType()
export class CreateUserDto {
  @Field()
  @IsEmail()
  email: string;

  @Field()
  @IsString()
  @MinLength(4)
  username: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  avatar?: string;
}
