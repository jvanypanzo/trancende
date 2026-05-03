export interface User {
    id: string;
    email: string;
    username?: string;
}
export interface AuthPayload {
    access_token: string;
    refresh_token?: string;
    user: User;
}
export interface JwtPayload {
    sub: string;
    email: string;
    iat: number;
    exp: number;
}
