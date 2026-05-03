import { Injectable, Logger } from '@nestjs/common';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class DatabaseService {
  private supabase: SupabaseClient;
  private readonly logger = new Logger(DatabaseService.name);

  constructor(private configService: ConfigService) {
    const supabaseUrl = this.configService.get<string>('SUPABASE_URL') || '';
    const supabaseKey = this.configService.get<string>('SUPABASE_SERVICE_ROLE_KEY') || '';

    if (!supabaseUrl || !supabaseKey) {
      this.logger.warn('Supabase URL or Service Role Key not configured');
    }

    this.supabase = createClient(supabaseUrl, supabaseKey, {
      global: {
        fetch: (url: RequestInfo | URL, options?: RequestInit) =>
          fetch(url, {
            ...options,
            signal: AbortSignal.timeout(30_000), // 30 second timeout
          }),
      },
    });
  }

  getClient(): SupabaseClient {
    return this.supabase;
  }

  async query(table: string, filters?: any): Promise<any[]> {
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

  async queryOne(table: string, id: string): Promise<any> {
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

  async insert(table: string, data: any): Promise<any> {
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

  async update(table: string, id: string, data: any): Promise<any> {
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

  async delete(table: string, id: string): Promise<boolean> {
    const { error } = await this.supabase.from(table).delete().eq('id', id);

    if (error) {
      throw new Error(`Delete error: ${error.message}`);
    }

    return true;
  }

  async addRelation(
    table: string,
    id: string,
    relationTable: string,
    relationId: string,
  ): Promise<any> {
    // Implementar lógica de relações
    return null;
  }

  async removeRelation(
    table: string,
    id: string,
    relationTable: string,
    relationId: string,
  ): Promise<any> {
    // Implementar lógica de relações
    return null;
  }

  async uploadFile(bucket: string, path: string, file: Buffer, mimeType: string): Promise<string> {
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
}
