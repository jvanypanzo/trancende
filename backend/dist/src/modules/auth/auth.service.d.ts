import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { LoginDto, SignupDto, AuthResponse, OAuth42CallbackDto, UserDto } from './dto/auth.dto';
export declare class AuthService {
    private jwtService;
    private configService;
    private supabase;
    constructor(jwtService: JwtService, configService: ConfigService);
    signup(signupDto: SignupDto): Promise<AuthResponse>;
    login(loginDto: LoginDto): Promise<AuthResponse>;
    getOAuth42AuthorizationUrl(): string;
    handleOAuth42Callback(callbackDto: OAuth42CallbackDto): Promise<AuthResponse>;
    private findOrCreateOAuth42User;
    private generateToken;
    verifyToken(token: string): any;
    getUserById(userId: string): Promise<UserDto>;
}
