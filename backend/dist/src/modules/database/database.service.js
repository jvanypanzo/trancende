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
var DatabaseService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.DatabaseService = void 0;
const common_1 = require("@nestjs/common");
const supabase_js_1 = require("@supabase/supabase-js");
const config_1 = require("@nestjs/config");
let DatabaseService = DatabaseService_1 = class DatabaseService {
    constructor(configService) {
        this.configService = configService;
        this.logger = new common_1.Logger(DatabaseService_1.name);
        const supabaseUrl = this.configService.get('SUPABASE_URL') || '';
        const supabaseKey = this.configService.get('SUPABASE_SERVICE_ROLE_KEY') || '';
        if (!supabaseUrl || !supabaseKey) {
            this.logger.warn('Supabase URL or Service Role Key not configured');
        }
        this.supabase = (0, supabase_js_1.createClient)(supabaseUrl, supabaseKey, {
            global: {
                fetch: (url, options) => fetch(url, {
                    ...options,
                    signal: AbortSignal.timeout(30_000),
                }),
            },
        });
    }
    getClient() {
        return this.supabase;
    }
    async query(table, filters) {
        let query = this.supabase.from(table).select();
        if (filters && filters.where) {
            Object.entries(filters.where).forEach(([key, value]) => {
                query = query.eq(key, value);
            });
        }
        const { data, error } = await query;
        if (error) {
            throw new Error(`Database error: ${error.message}`);
        }
        return data || [];
    }
    async queryOne(table, id) {
        const { data, error } = await this.supabase
            .from(table)
            .select()
            .eq('id', id)
            .single();
        if (error) {
            return null;
        }
        return data;
    }
    async insert(table, data) {
        const { data: result, error } = await this.supabase
            .from(table)
            .insert([data])
            .select()
            .single();
        if (error) {
            throw new Error(`Insert error: ${error.message}`);
        }
        return result;
    }
    async update(table, id, data) {
        const { data: result, error } = await this.supabase
            .from(table)
            .update(data)
            .eq('id', id)
            .select()
            .single();
        if (error) {
            throw new Error(`Update error: ${error.message}`);
        }
        return result;
    }
    async delete(table, id) {
        const { error } = await this.supabase.from(table).delete().eq('id', id);
        if (error) {
            throw new Error(`Delete error: ${error.message}`);
        }
        return true;
    }
    async addRelation(table, id, relationTable, relationId) {
        return null;
    }
    async removeRelation(table, id, relationTable, relationId) {
        return null;
    }
    async uploadFile(bucket, path, file, mimeType) {
        const { data, error } = await this.supabase.storage
            .from(bucket)
            .upload(path, file, {
            contentType: mimeType,
            upsert: true,
        });
        if (error) {
            throw new Error(`Upload error: ${error.message}`);
        }
        const { data: publicUrlData } = this.supabase.storage
            .from(bucket)
            .getPublicUrl(path);
        return publicUrlData.publicUrl;
    }
};
exports.DatabaseService = DatabaseService;
exports.DatabaseService = DatabaseService = DatabaseService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], DatabaseService);
//# sourceMappingURL=database.service.js.map