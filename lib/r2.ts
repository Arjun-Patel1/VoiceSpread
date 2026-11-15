// Re-export storage functions to redirect R2 uploads directly to Supabase vokvelo-media bucket
export {
  uploadToStorage as uploadToR2,
  uploadToStorage,
  getSupabaseClient,
  deleteFromStorage,
  deleteUserStorageFolder,
  extractStoragePath,
} from './storage';
