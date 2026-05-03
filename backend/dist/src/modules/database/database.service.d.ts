import { SupabaseClient } from '@supabase/supabase-js';
import { ConfigService } from '@nestjs/config';
export declare class DatabaseService {
    private configService;
    private supabase;
    private readonly logger;
    constructor(configService: ConfigService);
    getClient(): SupabaseClient;
    query(table: string, filters?: any): Promise<any[]>;
    queryOne(table: string, id: string): Promise<any>;
    insert(table: string, data: any): Promise<any>;
    update(table: string, id: string, data: any): Promise<any>;
    delete(table: string, id: string): Promise<boolean>;
    addRelation(table: string, id: string, relationTable: string, relationId: string): Promise<any>;
    removeRelation(table: string, id: string, relationTable: string, relationId: string): Promise<any>;
    uploadFile(bucket: string, path: string, file: Buffer, mimeType: string): Promise<string>;
}
