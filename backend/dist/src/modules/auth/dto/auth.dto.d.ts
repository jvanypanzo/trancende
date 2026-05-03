export declare class LoginDto {
    email: string;
    password: string;
}
export declare class SignupDto {
    email: string;
    username: string;
    password: string;
    display_name?: string;
}
export declare class OAuth42CallbackDto {
    code: string;
    state?: string;
}
export declare class AuthResponse {
    access_token: string;
    refresh_token?: string;
    user_id: string;
    email: string;
    username: string;
    auth_provider?: string;
}
export declare class UserDto {
    id: string;
    email: string;
    username: string;
    display_name: string;
    avatar_url?: string;
    bio?: string;
    auth_provider: string;
}
