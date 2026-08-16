import { mkdir, writeFile, unlink } from "fs/promises";
import path from "path";

/**
 * File storage behind an interface so cloud storage (S3, R2, Supabase…) can be
 * swapped in later: implement FileStorage and change the export at the bottom.
 */
export interface FileStorage {
  /** Saves a file and returns its public URL path. */
  save(buffer: Buffer, relativePath: string): Promise<string>;
  remove(publicPath: string): Promise<void>;
}

const PUBLIC_DIR = path.join(process.cwd(), "public");

class LocalStorage implements FileStorage {
  async save(buffer: Buffer, relativePath: string): Promise<string> {
    const safe = relativePath.replace(/\.\./g, "").replace(/^\/+/, "");
    const abs = path.join(PUBLIC_DIR, safe);
    await mkdir(path.dirname(abs), { recursive: true });
    await writeFile(abs, buffer);
    return `/${safe.replace(/\\/g, "/")}`;
  }

  async remove(publicPath: string): Promise<void> {
    const safe = publicPath.replace(/\.\./g, "").replace(/^\/+/, "");
    try {
      await unlink(path.join(PUBLIC_DIR, safe));
    } catch {
      // already gone — fine
    }
  }
}

export const storage: FileStorage = new LocalStorage();

export const ALLOWED_IMAGE_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export const MAX_UPLOAD_BYTES = 6 * 1024 * 1024;
