import { createClient, SupabaseClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';

const globalForSupabase = globalThis as unknown as {
  supabaseClient: SupabaseClient | undefined;
};

export function getSupabaseClient(): SupabaseClient {
  if (globalForSupabase.supabaseClient) {
    return globalForSupabase.supabaseClient;
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://nuwgamihjoeemmufrwfc.supabase.co';
  // Use service role key if available to bypass RLS for uploads, else anon key
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

  const client = createClient(supabaseUrl, supabaseKey);

  if (process.env.NODE_ENV !== 'production') {
    globalForSupabase.supabaseClient = client;
  }

  return client;
}

/**
 * Uploads a file buffer or Uint8Array directly to the Supabase Public Storage Bucket ('vokvelo-media').
 * Always saves a high-reliability local copy in public/media/ so images NEVER 404 if cloud storage fails.
 * Returns the accessible URL (Supabase public URL or local /media/... fallback).
 */
export async function uploadToStorage(
  filePath: string,
  body: Buffer | Uint8Array,
  contentType: string
): Promise<string> {
  const bucketName = process.env.SUPABASE_STORAGE_BUCKET || 'vokvelo-media';
  const supabase = getSupabaseClient();

  // 1. Always persist local copy in public/media/ for zero-failure delivery
  let localUrl = '';
  try {
    const localFsPath = path.join(process.cwd(), 'public', 'media', filePath);
    const localDir = path.dirname(localFsPath);
    if (!fs.existsSync(localDir)) {
      fs.mkdirSync(localDir, { recursive: true });
    }
    fs.writeFileSync(localFsPath, body);
    localUrl = `/media/${filePath}`;
  } catch (fsErr) {
    console.warn('[Storage Local Mirror Warning]:', fsErr);
  }

  // 2. Upload to Supabase Storage Bucket
  try {
    const { error } = await supabase.storage.from(bucketName).upload(filePath, body, {
      contentType,
      upsert: true,
    });

    if (error) {
      console.warn('[Supabase Storage] Cloud upload failed, using fallback:', error.message);
      if (localUrl) {
        try {
          const localFsPath = path.join(process.cwd(), 'public', localUrl.replace(/^\/+/, ''));
          if (fs.existsSync(localFsPath)) return localUrl;
        } catch {}
      }
      const mime = contentType || 'image/png';
      const b64 = Buffer.isBuffer(body) ? body.toString('base64') : Buffer.from(body).toString('base64');
      return `data:${mime};base64,${b64}`;
    }

    const { data } = supabase.storage.from(bucketName).getPublicUrl(filePath);
    return data.publicUrl || localUrl;
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    console.warn('[Supabase Storage Exception]:', msg);
    if (localUrl) {
      try {
        const localFsPath = path.join(process.cwd(), 'public', localUrl.replace(/^\/+/, ''));
        if (fs.existsSync(localFsPath)) return localUrl;
      } catch {}
    }
    const mime = contentType || 'image/png';
    const b64 = Buffer.isBuffer(body) ? body.toString('base64') : Buffer.from(body).toString('base64');
    return `data:${mime};base64,${b64}`;
  }
}

/**
 * Deletes an array of file paths from Supabase Storage.
 */
export async function deleteFromStorage(
  filePaths: string[],
  bucketName?: string
): Promise<{ deleted: string[]; error?: string }> {
  if (!filePaths || filePaths.length === 0) {
    return { deleted: [] };
  }
  const bucket = bucketName || process.env.SUPABASE_STORAGE_BUCKET || 'vokvelo-media';
  const supabase = getSupabaseClient();

  try {
    const { data, error } = await supabase.storage.from(bucket).remove(filePaths);
    if (error) {
      console.error('[Supabase Storage] Delete error:', error.message);
      return { deleted: [], error: error.message };
    }
    const deletedNames = (data || []).map((f) => f.name);
    return { deleted: deletedNames };
  } catch (err: any) {
    console.error('[Supabase Storage] Delete exception:', err);
    return { deleted: [], error: err.message };
  }
}

/**
 * Extracts the storage object path from a Supabase URL or raw path.
 */
export function extractStoragePath(urlOrPath: string | null | undefined): string | null {
  if (!urlOrPath) return null;
  const bucketName = process.env.SUPABASE_STORAGE_BUCKET || 'vokvelo-media';
  const marker = `/object/public/${bucketName}/`;
  if (urlOrPath.includes(marker)) {
    return urlOrPath.split(marker)[1] || null;
  }
  if (urlOrPath.startsWith('http://') || urlOrPath.startsWith('https://')) {
    const parts = urlOrPath.split(`/${bucketName}/`);
    if (parts.length > 1) {
      return parts[1];
    }
  }
  return urlOrPath;
}

/**
 * Purges all storage objects for a user under posts/{userId}
 */
export async function deleteUserStorageFolder(
  userId: string,
  bucketName?: string
): Promise<{ deletedCount: number; error?: string }> {
  const bucket = bucketName || process.env.SUPABASE_STORAGE_BUCKET || 'vokvelo-media';
  const supabase = getSupabaseClient();
  const folderPrefix = `posts/${userId}`;

  try {
    const { data: files, error: listError } = await supabase.storage.from(bucket).list(folderPrefix, {
      limit: 1000,
    });

    if (listError) {
      console.error('[Supabase Storage] Folder list error:', listError.message);
      return { deletedCount: 0, error: listError.message };
    }

    if (!files || files.length === 0) {
      return { deletedCount: 0 };
    }

    const pathsToDelete = files.map((f) => `${folderPrefix}/${f.name}`);
    const { deleted, error: deleteError } = await deleteFromStorage(pathsToDelete, bucket);

    return {
      deletedCount: deleted.length || pathsToDelete.length,
      error: deleteError,
    };
  } catch (err: any) {
    console.error('[Supabase Storage] Purge folder exception:', err);
    return { deletedCount: 0, error: err.message };
  }
}

// Backward-compatible alias for existing imports
export const uploadToR2 = uploadToStorage;
