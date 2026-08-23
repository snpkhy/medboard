export const AVATAR_STORAGE = Symbol('AVATAR_STORAGE');

export interface AvatarStorage {
  /**
   * Uploads an avatar image and returns the public URL.
   */
  uploadPublic(path: string, data: Buffer, mimeType: string): Promise<string>;

  /**
   * Removes an avatar image.
   */
  remove(path: string): Promise<void>;
}
