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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthController = void 0;
const common_1 = require("@nestjs/common");
const auth_service_1 = require("./auth.service");
const public_decorator_1 = require("../../common/decorators/public.decorator");
let AuthController = class AuthController {
    constructor(authService) {
        this.authService = authService;
    }
    async oauth42Callback(code, state, error, res) {
        if (error) {
            throw new common_1.BadRequestException(`OAuth error: ${error}`);
        }
        if (!code) {
            throw new common_1.BadRequestException('Missing authorization code');
        }
        try {
            const authResponse = await this.authService.handleOAuth42Callback({
                code,
                state,
            });
            const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:8080';
            const redirectUrl = `${frontendUrl}/auth/oauth42-callback?token=${authResponse.access_token}&user_id=${authResponse.user_id}`;
            console.log('OAuth 42 callback successful, redirecting to:', redirectUrl);
            return res.redirect(redirectUrl);
        }
        catch (error) {
            const message = error instanceof Error ? error.message : 'Authentication failed';
            console.error('OAuth 42 callback error:', error);
            return res.redirect(`${process.env.FRONTEND_URL || 'http://localhost:8080'}/auth/oauth42-callback?error=${encodeURIComponent(message)}`);
        }
    }
    health() {
        return { status: 'ok' };
    }
};
exports.AuthController = AuthController;
__decorate([
    (0, public_decorator_1.Public)(),
    (0, common_1.Get)('42/callback'),
    __param(0, (0, common_1.Query)('code')),
    __param(1, (0, common_1.Query)('state')),
    __param(2, (0, common_1.Query)('error')),
    __param(3, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String, Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "oauth42Callback", null);
__decorate([
    (0, public_decorator_1.Public)(),
    (0, common_1.Get)('health'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], AuthController.prototype, "health", null);
exports.AuthController = AuthController = __decorate([
    (0, common_1.Controller)('api/auth'),
    __metadata("design:paramtypes", [auth_service_1.AuthService])
], AuthController);
//# sourceMappingURL=auth.controller.js.map