import { ConfigService } from '@nestjs/config';
import { DatabaseService } from '../database/database.service';
export interface UploadOptions {
    bucket: string;
    folder: string;
    isPublic?: boolean;
    metadata?: Record<string, any>;
}
export interface UploadResult {
    path: string;
    url: string;
    size: number;
    mimeType: string;
}
export declare class StorageService {
    private configService;
    private databaseService;
    private readonly logger;
    private supabase;
    private uploadedFiles;
    constructor(configService: ConfigService, databaseService: DatabaseService);
    private initializeSupabaseIfNeeded;
    uploadFile(file: Buffer | Uint8Array, fileName: string, options: UploadOptions): Promise<UploadResult>;
    deleteFile(bucket: string, filePath: string): Promise<boolean>;
    getSignedUrl(bucket: string, filePath: string, expiresIn?: number): Promise<string>;
    listFiles(bucket: string, folder: string): Promise<any[]>;
    private getMimeType;
    uploadPlaylistImage(playlistId: string, imageData: Buffer, userId: string, mimeType?: string): Promise<string>;
    private logUpload;
}
