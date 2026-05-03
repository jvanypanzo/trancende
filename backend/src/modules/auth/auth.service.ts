import { Injectable, UnauthorizedException, BadRequestException, ConflictException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import * as bcrypt from 'bcrypt';
import axios from 'axios';
import { LoginDto, SignupDto, AuthResponse, OAuth42CallbackDto, UserDto } from './dto/auth.dto';

@Injectable()
export class AuthService {
  private supabase: SupabaseClient;

  constructor(
    private jwtService: JwtService,
    private configService: ConfigService,
  ) {
    const supabaseUrl = this.configService.get<string>('SUPABASE_URL') || '';
    const supabaseKey = this.configService.get<string>('SUPABASE_SERVICE_ROLE_KEY') || '';
    this.supabase = createClient(supabaseUrl, supabaseKey);
  }

  /**
   * Local authentication - Sign up with email and password
   */
  async signup(signupDto: SignupDto): Promise<AuthResponse> {
    const { email, username, password, display_name } = signupDto;

    // Check if user already exists
    const existingUser = await this.supabase
      .from('users')
      .select('id')
      .or(`email.eq.${email},username.eq.${username}`)
      .single();

    if (existingUser.data) {
      throw new ConflictException('Email or username already exists');
    }

    // Hash password
    const password_hash = await bcrypt.hash(password, 10);

    // Create user
    const { data: user, error } = await this.supabase
      .from('users')
      .insert([
        {
          email,
          username,
          password_hash,
          display_name: display_name || username,
          auth_provider: 'local',
        },
      ])
      .select()
      .single();

    if (error || !user) {
      throw new BadRequestException('Failed to create user');
    }

    // Generate JWT token
    const token = this.generateToken(user.id, email, username);

    return {
      access_token: token,
      user_id: user.id,
      email: user.email,
      username: user.username,
      auth_provider: 'local',
    };
  }

  /**
   * Local authentication - Login with email and password
   */
  async login(loginDto: LoginDto): Promise<AuthResponse> {
    const { email, password } = loginDto;

    // Get user from database
    const { data: user, error } = await this.supabase
      .from('users')
      .select('id, email, username, password_hash, auth_provider')
      .eq('email', email)
      .single();

    if (error || !user) {
      throw new UnauthorizedException('Invalid email or password');
    }

    // Check if user is local auth provider
    if (user.auth_provider !== 'local') {
      throw new UnauthorizedException(`User registered with ${user.auth_provider}. Please use that method to login.`);
    }

    // Verify password
    const passwordMatch = await bcrypt.compare(password, user.password_hash);
    if (!passwordMatch) {
      throw new UnauthorizedException('Invalid email or password');
    }

    // Generate JWT token
    const token = this.generateToken(user.id, user.email, user.username);

    return {
      access_token: token,
      user_id: user.id,
      email: user.email,
      username: user.username,
      auth_provider: 'local',
    };
  }

  /**
   * OAuth 42 authentication - Get authorization URL
   */
  getOAuth42AuthorizationUrl(): string {
    const client_id = this.configService.get<string>('OAUTH_42_CLIENT_ID');
    const redirect_uri = this.configService.get<string>('OAUTH_42_REDIRECT_URI');
    const state = Math.random().toString(36).substring(7);

    if (!client_id || !redirect_uri) {
      throw new Error('OAuth 42 credentials missing: OAUTH_42_CLIENT_ID or OAUTH_42_REDIRECT_URI not configured');
    }

    // 42 API scopes - omit scope to use default permissions
    return `https://api.intra.42.fr/oauth/authorize?client_id=${client_id}&redirect_uri=${encodeURIComponent(redirect_uri)}&response_type=code&state=${state}`;
  }

  /**
   * OAuth 42 authentication - Handle callback
   */
  async handleOAuth42Callback(callbackDto: OAuth42CallbackDto): Promise<AuthResponse> {
    const { code } = callbackDto;

    try {
      console.log('Starting OAuth 42 callback with code:', code);
      
      // Exchange code for access token
      const tokenEndpoint = 'https://api.intra.42.fr/oauth/token';
      const tokenPayload = {
        grant_type: 'authorization_code',
        client_id: this.configService.get<string>('OAUTH_42_CLIENT_ID'),
        client_secret: this.configService.get<string>('OAUTH_42_CLIENT_SECRET'),
        code,
        redirect_uri: this.configService.get<string>('OAUTH_42_REDIRECT_URI'),
      };

      console.log('Requesting token from 42 API with payload:', {
        ...tokenPayload,
        client_secret: '***hidden***',
      });

      const token_response = await axios.post(tokenEndpoint, tokenPayload);
      const access_token = token_response.data.access_token;

      console.log('Successfully obtained access token from 42 API');

      // Get user info from 42
      const user_response = await axios.get('https://api.intra.42.fr/v2/me', {
        headers: {
          Authorization: `Bearer ${access_token}`,
        },
      });

      const profile42 = user_response.data;
      console.log('Retrieved user profile from 42 API:', { login: profile42.login, id: profile42.id });

      // Check if user exists
      let user = await this.findOrCreateOAuth42User(profile42);

      // Generate JWT token
      const token = this.generateToken(user.id, user.email, user.username);

      console.log('OAuth 42 authentication successful for user:', user.username);

      return {
        access_token: token,
        user_id: user.id,
        email: user.email,
        username: user.username,
        auth_provider: '42',
      };
    } catch (error) {
      console.error('OAuth 42 callback error:', error);
      
      if (axios.isAxiosError(error)) {
        console.error('Axios error response:', error.response?.data);
        console.error('Axios error status:', error.response?.status);
        throw new BadRequestException(
          `Failed to authenticate with 42: ${error.response?.data?.error || error.message}`,
        );
      }
      
      throw new BadRequestException('Failed to authenticate with 42');
    }
  }

  /**
   * Find or create user from 42 OAuth profile
   */
  private async findOrCreateOAuth42User(profile42: any): Promise<UserDto> {
    const provider_id = profile42.id.toString();
    const email = profile42.email;
    const username = profile42.login;
    const display_name = profile42.usual_full_name || profile42.login;
    const avatar_url = profile42.image?.versions?.medium;

    console.log('🔍 Finding or creating OAuth user:', {
      provider_id,
      email,
      username,
      display_name,
    });

    // Try to find existing user
    const { data: existing_user } = await this.supabase
      .from('users')
      .select('*')
      .eq('provider_id', provider_id)
      .single();

    if (existing_user) {
      console.log('✅ Found existing user:', existing_user.username);
      return existing_user;
    }

    // Check if email already exists
    const { data: email_user } = await this.supabase
      .from('users')
      .select('*')
      .eq('email', email)
      .single();

    if (email_user) {
      console.log('📧 Email already exists, updating provider info');
      // Email exists, update provider info
      const { data: updated } = await this.supabase
        .from('users')
        .update({
          auth_provider: '42',
          provider_id,
        })
        .eq('id', email_user.id)
        .select('*')
        .single();
      return updated;
    }

    // Create new user
    let final_username = username;
    let counter = 0;

    // Check for username collisions
    while (true) {
      const { data: existing } = await this.supabase
        .from('users')
        .select('id')
        .eq('username', final_username)
        .single();

      if (!existing) break;
      counter++;
      final_username = `${username}${counter}`;
    }

    console.log('➕ Creating new user with username:', final_username);

    const { data: new_user, error } = await this.supabase
      .from('users')
      .insert([
        {
          email,
          username: final_username,
          display_name,
          avatar_url,
          auth_provider: '42',
          provider_id,
          password_hash: null, // No password for OAuth users
        },
      ])
      .select('*')
      .single();

    if (error) {
      console.error('Supabase error creating user:', error);
      console.error('Error details:', {
        code: error.code,
        message: error.message,
        hint: error.hint,
        details: error.details,
      });
      throw new BadRequestException(`Failed to create user from 42 profile: ${error.message}`);
    }

    if (!new_user) {
      console.error('New user data is null after insert');
      throw new BadRequestException('Failed to create user from 42 profile: no data returned');
    }

    console.log('Successfully created user:', new_user.username);
    return new_user;
  }

  /**
   * Generate JWT token
   */
  private generateToken(userId: string, email: string, username: string): string {
    const payload = {
      id: userId,
      sub: userId,
      email,
      username,
      iat: Math.floor(Date.now() / 1000),
    };

    return this.jwtService.sign(payload, {
      expiresIn: '24h',
      secret: this.configService.get<string>('JWT_SECRET') || 'your-secret-key',
    });
  }

  /**
   * Verify and decode JWT token
   */
  verifyToken(token: string): any {
    try {
      return this.jwtService.verify(token, {
        secret: this.configService.get<string>('JWT_SECRET') || 'your-secret-key',
      });
    } catch {
      throw new UnauthorizedException('Invalid token');
    }
  }

  /**
   * Get user by ID
   */
  async getUserById(userId: string): Promise<UserDto> {
    const { data: user, error } = await this.supabase
      .from('users')
      .select('*')
      .eq('id', userId)
      .single();

    if (error || !user) {
      throw new BadRequestException('User not found');
    }

    return user;
  }
}
