import { AuthService } from './auth.service';
import { LoginDto, SignupDto, AuthResponse, OAuth42CallbackDto } from './dto/auth.dto';
export declare class AuthResolver {
    private authService;
    constructor(authService: AuthService);
    login(loginDto: LoginDto): Promise<AuthResponse>;
    signup(signupDto: SignupDto): Promise<AuthResponse>;
    oauth42AuthorizationUrl(): Promise<string>;
    oauth42Callback(callbackDto: OAuth42CallbackDto): Promise<AuthResponse>;
}
