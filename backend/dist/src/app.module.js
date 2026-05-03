"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const graphql_1 = require("@nestjs/graphql");
const apollo_1 = require("@nestjs/apollo");
const path_1 = require("path");
const app_config_1 = require("./config/app.config");
const database_config_1 = require("./config/database.config");
const jwt_config_1 = require("./config/jwt.config");
const database_module_1 = require("./modules/database/database.module");
const health_module_1 = require("./modules/health/health.module");
const auth_module_1 = require("./modules/auth/auth.module");
const users_module_1 = require("./modules/users/users.module");
const playlists_module_1 = require("./modules/playlists/playlists.module");
const songs_module_1 = require("./modules/songs/songs.module");
const chat_module_1 = require("./modules/chat/chat.module");
const messages_module_1 = require("./modules/messages/messages.module");
const storage_module_1 = require("./modules/storage/storage.module");
const folders_module_1 = require("./modules/folders/folders.module");
const external_playlists_module_1 = require("./modules/external-playlists/external-playlists.module");
const logging_interceptor_1 = require("./common/interceptors/logging.interceptor");
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            config_1.ConfigModule.forRoot({
                isGlobal: true,
                envFilePath: '.env',
                load: [app_config_1.appConfig, database_config_1.databaseConfig, jwt_config_1.jwtConfig],
            }),
            graphql_1.GraphQLModule.forRoot({
                driver: apollo_1.ApolloDriver,
                autoSchemaFile: (0, path_1.join)(process.cwd(), 'src/schema.gql'),
                sortSchema: true,
                playground: true,
                context: ({ req, res }) => ({ req, res }),
            }),
            database_module_1.DatabaseModule,
            auth_module_1.AuthModule,
            storage_module_1.StorageModule,
            health_module_1.HealthModule,
            users_module_1.UsersModule,
            playlists_module_1.PlaylistsModule,
            songs_module_1.SongsModule,
            chat_module_1.ChatModule,
            messages_module_1.MessagesModule,
            folders_module_1.FoldersModule,
            external_playlists_module_1.ExternalPlaylistsModule,
        ],
        providers: [
            {
                provide: 'APP_INTERCEPTOR',
                useClass: logging_interceptor_1.LoggingInterceptor,
            },
        ],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map