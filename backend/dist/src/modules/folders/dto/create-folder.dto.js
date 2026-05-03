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
exports.RemovePlaylistFromFolderDto = exports.AddPlaylistToFolderDto = exports.UpdateFolderDto = exports.CreateFolderDto = void 0;
const graphql_1 = require("@nestjs/graphql");
const class_validator_1 = require("class-validator");
let CreateFolderDto = class CreateFolderDto {
};
exports.CreateFolderDto = CreateFolderDto;
__decorate([
    (0, graphql_1.Field)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateFolderDto.prototype, "name", void 0);
__decorate([
    (0, graphql_1.Field)({ nullable: true }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateFolderDto.prototype, "description", void 0);
__decorate([
    (0, graphql_1.Field)({ nullable: true }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsUUID)(),
    __metadata("design:type", String)
], CreateFolderDto.prototype, "parentFolderId", void 0);
__decorate([
    (0, graphql_1.Field)({ nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], CreateFolderDto.prototype, "imageUrl", void 0);
exports.CreateFolderDto = CreateFolderDto = __decorate([
    (0, graphql_1.InputType)()
], CreateFolderDto);
let UpdateFolderDto = class UpdateFolderDto {
};
exports.UpdateFolderDto = UpdateFolderDto;
__decorate([
    (0, graphql_1.Field)({ nullable: true }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateFolderDto.prototype, "name", void 0);
__decorate([
    (0, graphql_1.Field)({ nullable: true }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateFolderDto.prototype, "description", void 0);
__decorate([
    (0, graphql_1.Field)({ nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], UpdateFolderDto.prototype, "imageUrl", void 0);
exports.UpdateFolderDto = UpdateFolderDto = __decorate([
    (0, graphql_1.InputType)()
], UpdateFolderDto);
let AddPlaylistToFolderDto = class AddPlaylistToFolderDto {
};
exports.AddPlaylistToFolderDto = AddPlaylistToFolderDto;
__decorate([
    (0, graphql_1.Field)(),
    (0, class_validator_1.IsUUID)(),
    __metadata("design:type", String)
], AddPlaylistToFolderDto.prototype, "playlistId", void 0);
__decorate([
    (0, graphql_1.Field)({ nullable: true }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.IsPositive)(),
    __metadata("design:type", Number)
], AddPlaylistToFolderDto.prototype, "position", void 0);
exports.AddPlaylistToFolderDto = AddPlaylistToFolderDto = __decorate([
    (0, graphql_1.InputType)()
], AddPlaylistToFolderDto);
let RemovePlaylistFromFolderDto = class RemovePlaylistFromFolderDto {
};
exports.RemovePlaylistFromFolderDto = RemovePlaylistFromFolderDto;
__decorate([
    (0, graphql_1.Field)(),
    (0, class_validator_1.IsUUID)(),
    __metadata("design:type", String)
], RemovePlaylistFromFolderDto.prototype, "playlistId", void 0);
exports.RemovePlaylistFromFolderDto = RemovePlaylistFromFolderDto = __decorate([
    (0, graphql_1.InputType)()
], RemovePlaylistFromFolderDto);
//# sourceMappingURL=create-folder.dto.js.map