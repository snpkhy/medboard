import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { SupabaseClient, createClient } from '@supabase/supabase-js';

import { AvatarStorage } from '../../application/ports/avatar-storage';

const BUCKET = 'avatars';

@Injectable()
export class SupabaseAvatarStorage implements AvatarStorage {
  private client: SupabaseClient | null = null;
  private bucketReady = false;

  private getClient(): SupabaseClient {
    if (!this.client) {
      const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
      const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
      if (!url || !key) {
        throw new InternalServerErrorException('Supabase storage credentials are not set');
      }
      this.client = createClient(url, key, {
        auth: { autoRefreshToken: false, persistSession: false },
      });
    }
    return this.client;
  }

  private async ensureBucket(): Promise<void> {
    if (this.bucketReady) return;
    const { error } = await this.getClient().storage.createBucket(BUCKET, { public: true });
    if (error && !/already exists|duplicate/i.test(error.message)) {
      throw new InternalServerErrorException(`Failed to create avatars bucket: ${error.message}`);
    }
    this.bucketReady = true;
  }

  async uploadPublic(path: string, data: Buffer, mimeType: string): Promise<string> {
    await this.ensureBucket();
    const { error } = await this.getClient()
      .storage.from(BUCKET)
      .upload(path, data, { contentType: mimeType, upsert: true });
    
    if (error) {
      throw new InternalServerErrorException(`Failed to upload avatar: ${error.message}`);
    }

    const { data: publicUrlData } = this.getClient().storage.from(BUCKET).getPublicUrl(path);
    return publicUrlData.publicUrl;
  }

  async remove(path: string): Promise<void> {
    await this.ensureBucket();
    const { error } = await this.getClient().storage.from(BUCKET).remove([path]);
    if (error) {
      throw new InternalServerErrorException(`Failed to delete avatar file: ${error.message}`);
    }
  }
}
