import { Resolver, Mutation, Args, Query } from '@nestjs/graphql';
import { AuthService } from './auth.service';
import { LoginDto, SignupDto, AuthResponse, OAuth42CallbackDto, UserDto } from './dto/auth.dto';
import { Public } from '@common/decorators/public.decorator';
import { UseGuards } from '@nestjs/common';

@Resolver()
export class AuthResolver {
  constructor(private authService: AuthService) {}

  // Local Authentication
  @Public()
  @Mutation(() => AuthResponse)
  async login(@Args('loginDto') loginDto: LoginDto): Promise<AuthResponse> {
    return this.authService.login(loginDto);
  }

  @Public()
  @Mutation(() => AuthResponse)
  async signup(@Args('signupDto') signupDto: SignupDto): Promise<AuthResponse> {
    return this.authService.signup(signupDto);
  }

  // OAuth 42 Authentication
  @Public()
  @Query(() => String)
  async oauth42AuthorizationUrl(): Promise<string> {
    return this.authService.getOAuth42AuthorizationUrl();
  }

  @Public()
  @Mutation(() => AuthResponse)
  async oauth42Callback(
    @Args('callbackDto') callbackDto: OAuth42CallbackDto,
  ): Promise<AuthResponse> {
    return this.authService.handleOAuth42Callback(callbackDto);
  }
}
