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
exports.FoldersResolver = void 0;
const graphql_1 = require("@nestjs/graphql");
const folders_service_1 = require("./folders.service");
const folder_entity_1 = require("./entities/folder.entity");
const create_folder_dto_1 = require("./dto/create-folder.dto");
const common_1 = require("@nestjs/common");
const jwt_auth_guard_1 = require("../../common/guards/jwt-auth.guard");
const current_user_decorator_1 = require("../../common/decorators/current-user.decorator");
let FoldersResolver = class FoldersResolver {
    constructor(foldersService) {
        this.foldersService = foldersService;
    }
    async myFolders(user) {
        return this.foldersService.findAll(user.id);
    }
    async folder(id) {
        return this.foldersService.findOne(id);
    }
    async foldersByParent(parentFolderId) {
        return this.foldersService.findByParent(parentFolderId);
    }
    async createFolder(user, input) {
        return this.foldersService.create(user.id, input);
    }
    async updateFolder(id, input) {
        return this.foldersService.update(id, input);
    }
    async deleteFolder(id) {
        return this.foldersService.delete(id);
    }
    async addPlaylistToFolder(folderId, input) {
        await this.foldersService.addPlaylistToFolder(folderId, input);
        return true;
    }
    async removePlaylistFromFolder(folderId, playlistId) {
        return this.foldersService.removePlaylistFromFolder(folderId, playlistId);
    }
};
exports.FoldersResolver = FoldersResolver;
__decorate([
    (0, graphql_1.Query)(() => [folder_entity_1.Folder]),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], FoldersResolver.prototype, "myFolders", null);
__decorate([
    (0, graphql_1.Query)(() => folder_entity_1.Folder, { nullable: true }),
    __param(0, (0, graphql_1.Args)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], FoldersResolver.prototype, "folder", null);
__decorate([
    (0, graphql_1.Query)(() => [folder_entity_1.Folder]),
    __param(0, (0, graphql_1.Args)('parentFolderId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], FoldersResolver.prototype, "foldersByParent", null);
__decorate([
    (0, graphql_1.Mutation)(() => folder_entity_1.Folder),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, graphql_1.Args)('input')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, create_folder_dto_1.CreateFolderDto]),
    __metadata("design:returntype", Promise)
], FoldersResolver.prototype, "createFolder", null);
__decorate([
    (0, graphql_1.Mutation)(() => folder_entity_1.Folder),
    __param(0, (0, graphql_1.Args)('id')),
    __param(1, (0, graphql_1.Args)('input')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, create_folder_dto_1.UpdateFolderDto]),
    __metadata("design:returntype", Promise)
], FoldersResolver.prototype, "updateFolder", null);
__decorate([
    (0, graphql_1.Mutation)(() => Boolean),
    __param(0, (0, graphql_1.Args)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], FoldersResolver.prototype, "deleteFolder", null);
__decorate([
    (0, graphql_1.Mutation)(() => Boolean),
    __param(0, (0, graphql_1.Args)('folderId')),
    __param(1, (0, graphql_1.Args)('input')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, create_folder_dto_1.AddPlaylistToFolderDto]),
    __metadata("design:returntype", Promise)
], FoldersResolver.prototype, "addPlaylistToFolder", null);
__decorate([
    (0, graphql_1.Mutation)(() => Boolean),
    __param(0, (0, graphql_1.Args)('folderId')),
    __param(1, (0, graphql_1.Args)('playlistId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], FoldersResolver.prototype, "removePlaylistFromFolder", null);
exports.FoldersResolver = FoldersResolver = __decorate([
    (0, graphql_1.Resolver)(() => folder_entity_1.Folder),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __metadata("design:paramtypes", [folders_service_1.FoldersService])
], FoldersResolver);
//# sourceMappingURL=folders.resolver.js.map