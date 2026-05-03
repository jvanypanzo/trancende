import { Controller, Get, Query, Res, BadRequestException } from '@nestjs/common';
import { Response } from 'express';
import { AuthService } from './auth.service';
import { Public } from '@common/decorators/public.decorator';

@Controller('api/auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  /**
   * OAuth 42 Callback Endpoint
   * Handles redirect from 42 API after user authorization
   */
  @Public()
  @Get('42/callback')
  async oauth42Callback(
    @Query('code') code: string,
    @Query('state') state: string,
    @Query('error') error: string,
    @Res() res: Response,
  ) {
    if (error) {
      throw new BadRequestException(`OAuth error: ${error}`);
    }

    if (!code) {
      throw new BadRequestException('Missing authorization code');
    }

    try {
      // Exchange code for token via AuthService
      const authResponse = await this.authService.handleOAuth42Callback({
        code,
        state,
      });

      // Redirect to frontend with token and user info
      // Match the frontend route that handles OAuth callback
      const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:8080';
      const redirectUrl = `${frontendUrl}/auth/oauth42-callback?token=${authResponse.access_token}&user_id=${authResponse.user_id}`;

      console.log('OAuth 42 callback successful, redirecting to:', redirectUrl);
      return res.redirect(redirectUrl);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Authentication failed';
      console.error('OAuth 42 callback error:', error);
      return res.redirect(
        `${process.env.FRONTEND_URL || 'http://localhost:8080'}/auth/oauth42-callback?error=${encodeURIComponent(message)}`,
      );
    }
  }

  /**
   * Health check endpoint
   */
  @Public()
  @Get('health')
  health() {
    return { status: 'ok' };
  }
}
