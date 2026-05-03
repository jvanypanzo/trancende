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
var StorageService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.StorageService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const supabase_js_1 = require("@supabase/supabase-js");
const database_service_1 = require("../database/database.service");
let StorageService = StorageService_1 = class StorageService {
    constructor(configService, databaseService) {
        this.configService = configService;
        this.databaseService = databaseService;
        this.logger = new common_1.Logger(StorageService_1.name);
        this.supabase = null;
        this.uploadedFiles = new Map();
    }
    initializeSupabaseIfNeeded() {
        if (this.supabase)
            return;
        const supabaseUrl = this.configService.get('SUPABASE_URL');
        const supabaseKey = this.configService.get('SUPABASE_SERVICE_ROLE_KEY') || this.configService.get('SUPABASE_ANON_KEY');
        if (!supabaseUrl || !supabaseKey) {
            throw new Error('Missing Supabase configuration. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env');
        }
        this.supabase = (0, supabase_js_1.createClient)(supabaseUrl, supabaseKey);
    }
    async uploadFile(file, fileName, options) {
        try {
            this.logger.log(`[uploadFile] Starting file upload: ${fileName}`);
            this.initializeSupabaseIfNeeded();
            if (!this.supabase) {
                throw new Error('Supabase client not initialized');
            }
            const { bucket, folder, isPublic = true, metadata } = options;
            this.logger.log(`[uploadFile] Bucket: ${bucket}, Folder: ${folder}, Public: ${isPublic}`);
            this.logger.log(`[uploadFile] Checking if bucket exists...`);
            const buckets = await this.supabase.storage.listBuckets();
            this.logger.log(`[uploadFile] Available buckets: ${buckets.data?.map(b => b.name).join(', ')}`);
            const bucketExists = buckets.data?.some(b => b.name === bucket);
            if (!bucketExists) {
                throw new common_1.BadRequestException(`Bucket '${bucket}' does not exist`);
            }
            const timestamp = Date.now();
            const randomStr = Math.random().toString(36).substring(7);
            const filePath = `${folder}/${timestamp}-${randomStr}-${fileName}`;
            this.logger.log(`[uploadFile] File path: ${filePath}`);
            this.logger.log(`[uploadFile] Uploading file...`);
            const { data, error } = await this.supabase.storage
                .from(bucket)
                .upload(filePath, file, {
                cacheControl: '3600',
                upsert: false,
                contentType: this.getMimeType(fileName),
            });
            if (error) {
                this.logger.error(`[uploadFile] Upload error:`, error);
                throw new common_1.InternalServerErrorException(`Upload failed: ${error.message}`);
            }
            this.logger.log(`[uploadFile] File uploaded successfully. Data:`, data);
            const { data: publicUrlData } = this.supabase.storage
                .from(bucket)
                .getPublicUrl(filePath);
            const result = {
                path: filePath,
                url: publicUrlData.publicUrl,
                size: file.length,
                mimeType: this.getMimeType(fileName),
            };
            await this.logUpload(filePath, bucket, file.length, this.getMimeType(fileName), metadata);
            return result;
        }
        catch (error) {
            throw new common_1.InternalServerErrorException(error instanceof Error ? error.message : 'File upload failed');
        }
    }
    async deleteFile(bucket, filePath) {
        try {
            this.initializeSupabaseIfNeeded();
            if (!this.supabase) {
                throw new Error('Supabase client not initialized');
            }
            const { error } = await this.supabase.storage.from(bucket).remove([filePath]);
            if (error) {
                throw new common_1.InternalServerErrorException(`Delete failed: ${error.message}`);
            }
            await this.databaseService.update('storage_uploads', filePath, {
                status: 'deleted',
            });
            return true;
        }
        catch (error) {
            throw new common_1.InternalServerErrorException(error instanceof Error ? error.message : 'File deletion failed');
        }
    }
    async getSignedUrl(bucket, filePath, expiresIn = 3600) {
        try {
            this.initializeSupabaseIfNeeded();
            if (!this.supabase) {
                throw new Error('Supabase client not initialized');
            }
            const { data, error } = await this.supabase.storage
                .from(bucket)
                .createSignedUrl(filePath, expiresIn);
            if (error) {
                throw new common_1.InternalServerErrorException(`Failed to get signed URL: ${error.message}`);
            }
            return data.signedUrl;
        }
        catch (error) {
            throw new common_1.InternalServerErrorException(error instanceof Error ? error.message : 'Failed to get signed URL');
        }
    }
    async listFiles(bucket, folder) {
        try {
            this.initializeSupabaseIfNeeded();
            if (!this.supabase) {
                throw new Error('Supabase client not initialized');
            }
            const { data, error } = await this.supabase.storage.from(bucket).list(folder);
            if (error) {
                throw new common_1.InternalServerErrorException(`List failed: ${error.message}`);
            }
            return data || [];
        }
        catch (error) {
            throw new common_1.InternalServerErrorException(error instanceof Error ? error.message : 'List files failed');
        }
    }
    getMimeType(fileName) {
        const ext = fileName.split('.').pop()?.toLowerCase();
        const mimeTypes = {
            mp3: 'audio/mpeg',
            wav: 'audio/wav',
            flac: 'audio/flac',
            m4a: 'audio/mp4',
            ogg: 'audio/ogg',
            jpg: 'image/jpeg',
            jpeg: 'image/jpeg',
            png: 'image/png',
            gif: 'image/gif',
            webp: 'image/webp',
            pdf: 'application/pdf',
            zip: 'application/zip',
            rar: 'application/x-rar-compressed',
        };
        return mimeTypes[ext || ''] || 'application/octet-stream';
    }
    async uploadPlaylistImage(playlistId, imageData, userId, mimeType = 'image/jpeg') {
        try {
            this.logger.log(`[uploadPlaylistImage] Starting upload for playlist ${playlistId}`);
            if (!imageData || imageData.length === 0) {
                throw new common_1.BadRequestException('Image data is empty');
            }
            this.logger.log(`[uploadPlaylistImage] Image buffer size: ${imageData.length} bytes`);
            const bucketName = this.configService.get('SUPABASE_BUCKET_IMAGES') || 'images';
            this.logger.log(`[uploadPlaylistImage] Using bucket: ${bucketName}`);
            const fileName = `cover-${Date.now()}.jpg`;
            this.logger.log(`[uploadPlaylistImage] File name: ${fileName}`);
            const result = await this.uploadFile(imageData, fileName, {
                bucket: bucketName,
                folder: `playlists/${playlistId}`,
                isPublic: true,
                metadata: { playlistId, uploaderId: userId },
            });
            this.logger.log(`[uploadPlaylistImage] Upload successful! URL: ${result.url}`);
            return result.url;
        }
        catch (error) {
            this.logger.error(`[uploadPlaylistImage] Error:`, error);
            throw new common_1.BadRequestException(`Playlist image upload failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
    }
    async logUpload(filePath, bucket, fileSize, mimeType, metadata) {
        try {
            await this.databaseService.insert('storage_uploads', {
                bucket_name: bucket,
                file_path: filePath,
                file_name: filePath.split('/').pop(),
                file_size: fileSize,
                mime_type: mimeType,
                metadata: metadata || {},
                status: 'completed',
                uploader_id: metadata?.uploaderId || '00000000-0000-0000-0000-000000000000',
            });
        }
        catch (error) {
            console.error('Failed to log upload to database:', error);
        }
    }
};
exports.StorageService = StorageService;
exports.StorageService = StorageService = StorageService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService,
        database_service_1.DatabaseService])
], StorageService);
//# sourceMappingURL=storage.service.js.map