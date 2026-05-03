"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const jwt_1 = require("@nestjs/jwt");
const config_1 = require("@nestjs/config");
const supabase_js_1 = require("@supabase/supabase-js");
const bcrypt = require("bcrypt");
const axios_1 = require("axios");
let AuthService = class AuthService {
    constructor(jwtService, configService) {
        this.jwtService = jwtService;
        this.configService = configService;
        const supabaseUrl = this.configService.get('SUPABASE_URL') || '';
        const supabaseKey = this.configService.get('SUPABASE_SERVICE_ROLE_KEY') || '';
        this.supabase = (0, supabase_js_1.createClient)(supabaseUrl, supabaseKey);
    }
    async signup(signupDto) {
        const { email, username, password, display_name } = signupDto;
        const existingUser = await this.supabase
            .from('users')
            .select('id')
            .or(`email.eq.${email},username.eq.${username}`)
            .single();
        if (existingUser.data) {
            throw new common_1.ConflictException('Email or username already exists');
        }
        const password_hash = await bcrypt.hash(password, 10);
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
            throw new common_1.BadRequestException('Failed to create user');
        }
        const token = this.generateToken(user.id, email, username);
        return {
            access_token: token,
            user_id: user.id,
            email: user.email,
            username: user.username,
            auth_provider: 'local',
        };
    }
    async login(loginDto) {
        const { email, password } = loginDto;
        const { data: user, error } = await this.supabase
            .from('users')
            .select('id, email, username, password_hash, auth_provider')
            .eq('email', email)
            .single();
        if (error || !user) {
            throw new common_1.UnauthorizedException('Invalid email or password');
        }
        if (user.auth_provider !== 'local') {
            throw new common_1.UnauthorizedException(`User registered with ${user.auth_provider}. Please use that method to login.`);
        }
        const passwordMatch = await bcrypt.compare(password, user.password_hash);
        if (!passwordMatch) {
            throw new common_1.UnauthorizedException('Invalid email or password');
        }
        const token = this.generateToken(user.id, user.email, user.username);
        return {
            access_token: token,
            user_id: user.id,
            email: user.email,
            username: user.username,
            auth_provider: 'local',
        };
    }
    getOAuth42AuthorizationUrl() {
        const client_id = this.configService.get('OAUTH_42_CLIENT_ID');
        const redirect_uri = this.configService.get('OAUTH_42_REDIRECT_URI');
        const state = Math.random().toString(36).substring(7);
        if (!client_id || !redirect_uri) {
            throw new Error('OAuth 42 credentials missing: OAUTH_42_CLIENT_ID or OAUTH_42_REDIRECT_URI not configured');
        }
        return `https://api.intra.42.fr/oauth/authorize?client_id=${client_id}&redirect_uri=${encodeURIComponent(redirect_uri)}&response_type=code&state=${state}`;
    }
    async handleOAuth42Callback(callbackDto) {
        const { code } = callbackDto;
        try {
            console.log('Starting OAuth 42 callback with code:', code);
            const tokenEndpoint = 'https://api.intra.42.fr/oauth/token';
            const tokenPayload = {
                grant_type: 'authorization_code',
                client_id: this.configService.get('OAUTH_42_CLIENT_ID'),
                client_secret: this.configService.get('OAUTH_42_CLIENT_SECRET'),
                code,
                redirect_uri: this.configService.get('OAUTH_42_REDIRECT_URI'),
            };
            console.log('Requesting token from 42 API with payload:', {
                ...tokenPayload,
                client_secret: '***hidden***',
            });
            const token_response = await axios_1.default.post(tokenEndpoint, tokenPayload);
            const access_token = token_response.data.access_token;
            console.log('Successfully obtained access token from 42 API');
            const user_response = await axios_1.default.get('https://api.intra.42.fr/v2/me', {
                headers: {
                    Authorization: `Bearer ${access_token}`,
                },
            });
            const profile42 = user_response.data;
            console.log('Retrieved user profile from 42 API:', { login: profile42.login, id: profile42.id });
            let user = await this.findOrCreateOAuth42User(profile42);
            const token = this.generateToken(user.id, user.email, user.username);
            console.log('OAuth 42 authentication successful for user:', user.username);
            return {
                access_token: token,
                user_id: user.id,
                email: user.email,
                username: user.username,
                auth_provider: '42',
            };
        }
        catch (error) {
            console.error('OAuth 42 callback error:', error);
            if (axios_1.default.isAxiosError(error)) {
                console.error('Axios error response:', error.response?.data);
                console.error('Axios error status:', error.response?.status);
                throw new common_1.BadRequestException(`Failed to authenticate with 42: ${error.response?.data?.error || error.message}`);
            }
            throw new common_1.BadRequestException('Failed to authenticate with 42');
        }
    }
    async findOrCreateOAuth42User(profile42) {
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
        const { data: existing_user } = await this.supabase
            .from('users')
            .select('*')
            .eq('provider_id', provider_id)
            .single();
        if (existing_user) {
            console.log('✅ Found existing user:', existing_user.username);
            return existing_user;
        }
        const { data: email_user } = await this.supabase
            .from('users')
            .select('*')
            .eq('email', email)
            .single();
        if (email_user) {
            console.log('📧 Email already exists, updating provider info');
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
        let final_username = username;
        let counter = 0;
        while (true) {
            const { data: existing } = await this.supabase
                .from('users')
                .select('id')
                .eq('username', final_username)
                .single();
            if (!existing)
                break;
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
                password_hash: null,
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
            throw new common_1.BadRequestException(`Failed to create user from 42 profile: ${error.message}`);
        }
        if (!new_user) {
            console.error('New user data is null after insert');
            throw new common_1.BadRequestException('Failed to create user from 42 profile: no data returned');
        }
        console.log('Successfully created user:', new_user.username);
        return new_user;
    }
    generateToken(userId, email, username) {
        const payload = {
            id: userId,
            sub: userId,
            email,
            username,
            iat: Math.floor(Date.now() / 1000),
        };
        return this.jwtService.sign(payload, {
            expiresIn: '24h',
            secret: this.configService.get('JWT_SECRET') || 'your-secret-key',
        });
    }
    verifyToken(token) {
        try {
            return this.jwtService.verify(token, {
                secret: this.configService.get('JWT_SECRET') || 'your-secret-key',
            });
        }
        catch {
            throw new common_1.UnauthorizedException('Invalid token');
        }
    }
    async getUserById(userId) {
        const { data: user, error } = await this.supabase
            .from('users')
            .select('*')
            .eq('id', userId)
            .single();
        if (error || !user) {
            throw new common_1.BadRequestException('User not found');
        }
        return user;
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [jwt_1.JwtService,
        config_1.ConfigService])
], AuthService);
//# sourceMappingURL=auth.service.js.map