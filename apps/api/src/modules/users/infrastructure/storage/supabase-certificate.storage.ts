import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { SupabaseClient, createClient } from '@supabase/supabase-js';

import { CertificateStorage } from '../../application/ports/certificate-storage';

const BUCKET = 'certificates';

@Injectable()
export class SupabaseCertificateStorage implements CertificateStorage {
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
    const { error } = await this.getClient().storage.createBucket(BUCKET, { public: false });
    // "Duplicate" means the bucket already exists — the state we want.
    if (error && !/already exists|duplicate/i.test(error.message)) {
      throw new InternalServerErrorException(`Failed to create storage bucket: ${error.message}`);
    }
    this.bucketReady = true;
  }

  async upload(path: string, data: Buffer, mimeType: string): Promise<void> {
    await this.ensureBucket();
    const { error } = await this.getClient()
      .storage.from(BUCKET)
      .upload(path, data, { contentType: mimeType, upsert: false });
    if (error) {
      throw new InternalServerErrorException(`Failed to upload certificate: ${error.message}`);
    }
  }

  async createSignedUrl(path: string, expiresInSeconds: number): Promise<string> {
    await this.ensureBucket();
    const { data, error } = await this.getClient()
      .storage.from(BUCKET)
      .createSignedUrl(path, expiresInSeconds);
    if (error || !data?.signedUrl) {
      throw new InternalServerErrorException(
        `Failed to create certificate link: ${error?.message ?? 'no url returned'}`,
      );
    }
    return data.signedUrl;
  }

  async remove(path: string): Promise<void> {
    await this.ensureBucket();
    const { error } = await this.getClient().storage.from(BUCKET).remove([path]);
    if (error) {
      throw new InternalServerErrorException(`Failed to delete certificate file: ${error.message}`);
    }
  }
}
