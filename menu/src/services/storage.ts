import { decode as base64Decode } from 'base64-arraybuffer';
import { supabase } from './supabase';
import { SUPABASE_STORAGE_BUCKET } from '@utils/constants';

export interface UploadableImage {
  uri: string;
  base64?: string;
  mimeType?: string;
  fileName?: string;
}

const extFromMime = (mime?: string): string => {
  if (mime?.includes('png')) return 'png';
  if (mime?.includes('webp')) return 'webp';
  return 'jpg';
};

export const uploadImage = async (
  image: UploadableImage,
  pathPrefix: string,
): Promise<string> => {
  if (!image.base64) {
    throw new Error('Image must include base64 data for upload');
  }
  const ext = extFromMime(image.mimeType);
  const mime = image.mimeType ?? 'image/jpeg';
  const fileName = `${pathPrefix}/${Date.now()}_${Math.random().toString(36).slice(2, 8)}.${ext}`;

  const bytes = base64Decode(image.base64);

  const { error } = await supabase.storage
    .from(SUPABASE_STORAGE_BUCKET)
    .upload(fileName, bytes, {
      contentType: mime,
      upsert: false,
    });
  if (error) throw error;

  const { data } = supabase.storage
    .from(SUPABASE_STORAGE_BUCKET)
    .getPublicUrl(fileName);
  return data.publicUrl;
};

export const deleteImage = async (publicUrl: string): Promise<void> => {
  const match = publicUrl.match(/\/storage\/v1\/object\/public\/[^/]+\/(.+)$/);
  if (!match) return;
  const path = decodeURIComponent(match[1]);
  await supabase.storage.from(SUPABASE_STORAGE_BUCKET).remove([path]);
};
