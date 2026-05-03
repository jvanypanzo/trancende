"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PlaylistsModule = void 0;
const common_1 = require("@nestjs/common");
const jwt_1 = require("@nestjs/jwt");
const config_1 = require("@nestjs/config");
const database_module_1 = require("../database/database.module");
const storage_module_1 = require("../storage/storage.module");
const jwt_auth_guard_1 = require("../../common/guards/jwt-auth.guard");
const playlists_service_1 = require("./playlists.service");
const playlists_resolver_1 = require("./playlists.resolver");
let PlaylistsModule = class PlaylistsModule {
};
exports.PlaylistsModule = PlaylistsModule;
exports.PlaylistsModule = PlaylistsModule = __decorate([
    (0, common_1.Module)({
        imports: [
            database_module_1.DatabaseModule,
            storage_module_1.StorageModule,
            jwt_1.JwtModule.registerAsync({
                inject: [config_1.ConfigService],
                useFactory: async (configService) => ({
                    secret: configService.get('JWT_SECRET') || 'your-secret-key',
                    signOptions: {
                        expiresIn: configService.get('JWT_EXPIRES_IN') || '24h',
                    },
                }),
            }),
        ],
        providers: [playlists_service_1.PlaylistsService, playlists_resolver_1.PlaylistsResolver, jwt_auth_guard_1.JwtAuthGuard],
        exports: [playlists_service_1.PlaylistsService],
    })
], PlaylistsModule);
//# sourceMappingURL=playlists.module.js.map