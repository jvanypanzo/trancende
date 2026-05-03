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
exports.ExternalPlaylist = exports.ExternalTrack = void 0;
const graphql_1 = require("@nestjs/graphql");
let ExternalTrack = class ExternalTrack {
};
exports.ExternalTrack = ExternalTrack;
__decorate([
    (0, graphql_1.Field)(),
    __metadata("design:type", String)
], ExternalTrack.prototype, "id", void 0);
__decorate([
    (0, graphql_1.Field)(),
    __metadata("design:type", String)
], ExternalTrack.prototype, "title", void 0);
__decorate([
    (0, graphql_1.Field)(),
    __metadata("design:type", String)
], ExternalTrack.prototype, "artist", void 0);
__decorate([
    (0, graphql_1.Field)(),
    __metadata("design:type", String)
], ExternalTrack.prototype, "albumName", void 0);
__decorate([
    (0, graphql_1.Field)({ nullable: true }),
    __metadata("design:type", String)
], ExternalTrack.prototype, "imageUrl", void 0);
__decorate([
    (0, graphql_1.Field)({ nullable: true }),
    __metadata("design:type", Number)
], ExternalTrack.prototype, "durationSeconds", void 0);
__decorate([
    (0, graphql_1.Field)(),
    __metadata("design:type", String)
], ExternalTrack.prototype, "externalUrl", void 0);
__decorate([
    (0, graphql_1.Field)(),
    __metadata("design:type", String)
], ExternalTrack.prototype, "source", void 0);
__decorate([
    (0, graphql_1.Field)({ nullable: true }),
    __metadata("design:type", String)
], ExternalTrack.prototype, "audioUrl", void 0);
exports.ExternalTrack = ExternalTrack = __decorate([
    (0, graphql_1.ObjectType)()
], ExternalTrack);
let ExternalPlaylist = class ExternalPlaylist {
};
exports.ExternalPlaylist = ExternalPlaylist;
__decorate([
    (0, graphql_1.Field)(),
    __metadata("design:type", String)
], ExternalPlaylist.prototype, "id", void 0);
__decorate([
    (0, graphql_1.Field)(),
    __metadata("design:type", String)
], ExternalPlaylist.prototype, "title", void 0);
__decorate([
    (0, graphql_1.Field)({ nullable: true }),
    __metadata("design:type", String)
], ExternalPlaylist.prototype, "description", void 0);
__decorate([
    (0, graphql_1.Field)({ nullable: true }),
    __metadata("design:type", String)
], ExternalPlaylist.prototype, "imageUrl", void 0);
__decorate([
    (0, graphql_1.Field)(),
    __metadata("design:type", String)
], ExternalPlaylist.prototype, "author", void 0);
__decorate([
    (0, graphql_1.Field)(() => graphql_1.Int),
    __metadata("design:type", Number)
], ExternalPlaylist.prototype, "tracksCount", void 0);
__decorate([
    (0, graphql_1.Field)(),
    __metadata("design:type", String)
], ExternalPlaylist.prototype, "source", void 0);
__decorate([
    (0, graphql_1.Field)(),
    __metadata("design:type", String)
], ExternalPlaylist.prototype, "externalUrl", void 0);
__decorate([
    (0, graphql_1.Field)(() => [ExternalTrack], { nullable: true }),
    __metadata("design:type", Array)
], ExternalPlaylist.prototype, "tracks", void 0);
__decorate([
    (0, graphql_1.Field)(),
    __metadata("design:type", Date)
], ExternalPlaylist.prototype, "createdAt", void 0);
exports.ExternalPlaylist = ExternalPlaylist = __decorate([
    (0, graphql_1.ObjectType)()
], ExternalPlaylist);
//# sourceMappingURL=external-playlist.entity.js.map