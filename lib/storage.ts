import { createClient, SupabaseClient } from '@supabase/supabase-js';

const globalForSupabase = globalThis as unknown as {
  supabaseClient: SupabaseClient | undefined;
};

export function getSupabaseClient(): SupabaseClient {
  if (globalForSupabase.supabaseClient) {
    return globalForSupabase.supabaseClient;
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://nuwgamihjoeemmufrwfc.supabase.co';
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

  const client = createClient(supabaseUrl, supabaseKey);

  if (process.env.NODE_ENV !== 'production') {
    globalForSupabase.supabaseClient = client;
  }

  return client;
}

/**
 * Uploads a file buffer or Uint8Array directly to the Supabase Public Storage Bucket ('vokvelo-media')
 * Returns the direct public URL.
 */
export async function uploadToStorage(
  filePath: string,
  body: Buffer | Uint8Array,
  contentType: string
): Promise<string> {
  const bucketName = process.env.SUPABASE_STORAGE_BUCKET || 'vokvelo-media';
  const supabase = getSupabaseClient();

  const { error } = await supabase.storage.from(bucketName).upload(filePath, body, {
    contentType,
    upsert: true,
  });

  if (error) {
    console.error('[Supabase Storage] Upload error:', error.message);
    // Graceful fallback to public URL format
    const publicUrl = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/${bucketName}/${filePath}`;
    return publicUrl;
  }

  const { data } = supabase.storage.from(bucketName).getPublicUrl(filePath);
  return data.publicUrl;
}

// Backward-compatible alias for existing imports
export const uploadToR2 = uploadToStorage;
