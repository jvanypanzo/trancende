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
exports.SongsController = void 0;
const common_1 = require("@nestjs/common");
const platform_express_1 = require("@nestjs/platform-express");
const songs_service_1 = require("./songs.service");
const jwt_auth_guard_1 = require("../../common/guards/jwt-auth.guard");
const current_user_decorator_1 = require("../../common/decorators/current-user.decorator");
const uuid_1 = require("uuid");
const database_service_1 = require("../database/database.service");
let SongsController = class SongsController {
    constructor(songsService, databaseService) {
        this.songsService = songsService;
        this.databaseService = databaseService;
    }
    async uploadSong(files, body, user) {
        const file = files.file?.[0];
        const cover = files.cover?.[0];
        if (!file) {
            throw new common_1.BadRequestException('Audio file is required');
        }
        const supabase = this.databaseService.getClient();
        const { data: dbUser } = await supabase
            .from('users')
            .select('role')
            .eq('id', user.id)
            .single();
        if (dbUser?.role !== 'admin') {
            throw new common_1.BadRequestException('Only admins can upload songs');
        }
        const { title, artist, album, genre, year, duration_ms } = body;
        if (!title || !artist) {
            throw new common_1.BadRequestException('Title and Artist are required');
        }
        const fileExt = file.originalname.split('.').pop();
        const fileName = `${(0, uuid_1.v4)()}.${fileExt}`;
        const filePath = `uploads/${fileName}`;
        try {
            const bucket = process.env.SUPABASE_BUCKET_MUSICS || 'musics';
            const fileUrl = await this.databaseService.uploadFile(bucket, filePath, file.buffer, file.mimetype);
            let imageUrl = undefined;
            if (cover) {
                const coverExt = cover.originalname.split('.').pop();
                const coverName = `${(0, uuid_1.v4)()}.${coverExt}`;
                const coverPath = `covers/${coverName}`;
                const imagesBucket = process.env.SUPABASE_BUCKET_IMAGES || 'images';
                imageUrl = await this.databaseService.uploadFile(imagesBucket, coverPath, cover.buffer, cover.mimetype);
            }
            const createSongDto = {
                title,
                artist,
                album: album || undefined,
                genre: genre || undefined,
                year: year ? parseInt(year, 10) : undefined,
                duration_ms: duration_ms ? parseInt(duration_ms, 10) : undefined,
                fileUrl,
                imageUrl,
                uploaderId: user.id,
            };
            const newSong = await this.songsService.create(createSongDto);
            return newSong;
        }
        catch (error) {
            throw new common_1.BadRequestException(`Failed to upload song: ${error.message}`);
        }
    }
};
exports.SongsController = SongsController;
__decorate([
    (0, common_1.Post)('upload'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.UseInterceptors)((0, platform_express_1.FileFieldsInterceptor)([
        { name: 'file', maxCount: 1 },
        { name: 'cover', maxCount: 1 },
    ])),
    __param(0, (0, common_1.UploadedFiles)()),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object, Object]),
    __metadata("design:returntype", Promise)
], SongsController.prototype, "uploadSong", null);
exports.SongsController = SongsController = __decorate([
    (0, common_1.Controller)('songs'),
    __metadata("design:paramtypes", [songs_service_1.SongsService,
        database_service_1.DatabaseService])
], SongsController);
//# sourceMappingURL=songs.controller.js.map