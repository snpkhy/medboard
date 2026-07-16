export interface CertificateStorage {
  upload(path: string, data: Buffer, mimeType: string): Promise<void>;
  createSignedUrl(path: string, expiresInSeconds: number): Promise<string>;
  remove(path: string): Promise<void>;
}

export const CERTIFICATE_STORAGE = Symbol('CertificateStorage');
