import { Response } from 'express';
import { AuthService } from './auth.service';
export declare class AuthController {
    private authService;
    constructor(authService: AuthService);
    oauth42Callback(code: string, state: string, error: string, res: Response): Promise<void>;
    health(): {
        status: string;
    };
}
