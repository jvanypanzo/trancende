"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ExternalPlaylistsModule = void 0;
const common_1 = require("@nestjs/common");
const external_playlists_resolver_1 = require("./external-playlists.resolver");
const deezer_service_1 = require("./deezer.service");
let ExternalPlaylistsModule = class ExternalPlaylistsModule {
};
exports.ExternalPlaylistsModule = ExternalPlaylistsModule;
exports.ExternalPlaylistsModule = ExternalPlaylistsModule = __decorate([
    (0, common_1.Module)({
        providers: [external_playlists_resolver_1.ExternalPlaylistsResolver, deezer_service_1.DeezerService],
        exports: [deezer_service_1.DeezerService],
    })
], ExternalPlaylistsModule);
//# sourceMappingURL=external-playlists.module.js.map