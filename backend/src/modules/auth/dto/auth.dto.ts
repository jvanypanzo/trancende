import { InputType, Field, ObjectType } from '@nestjs/graphql';
import { IsEmail, IsString, MinLength } from 'class-validator';

@InputType()
export class LoginDto {
  @Field()
  @IsEmail()
  email: string;

  @Field()
  @IsString()
  @MinLength(6)
  password: string;
}

@InputType()
export class SignupDto {
  @Field()
  @IsEmail()
  email: string;

  @Field()
  @IsString()
  @MinLength(4)
  username: string;

  @Field()
  @IsString()
  @MinLength(6)
  password: string;

  @Field({ nullable: true })
  display_name?: string;
}

@InputType()
export class OAuth42CallbackDto {
  @Field()
  code: string;

  @Field({ nullable: true })
  state?: string;
}

@ObjectType()
export class AuthResponse {
  @Field()
  access_token: string;

  @Field({ nullable: true })
  refresh_token?: string;

  @Field()
  user_id: string;

  @Field()
  email: string;

  @Field()
  username: string;

  @Field({ nullable: true })
  auth_provider?: string;
}

@ObjectType()
export class UserDto {
  @Field()
  id: string;

  @Field()
  email: string;

  @Field()
  username: string;

  @Field()
  display_name: string;

  @Field({ nullable: true })
  avatar_url?: string;

  @Field({ nullable: true })
  bio?: string;

  @Field()
  auth_provider: string;
}
