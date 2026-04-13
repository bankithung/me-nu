import { useState } from 'react';
import { Alert } from 'react-native';
import {
  launchCamera,
  launchImageLibrary,
  MediaType,
  PhotoQuality,
} from 'react-native-image-picker';
import { UploadableImage } from '@services/storage';

interface PickOptions {
  source: 'camera' | 'library';
}

const COMMON_OPTIONS = {
  mediaType: 'photo' as MediaType,
  includeBase64: true,
  quality: 0.7 as PhotoQuality,
  maxWidth: 1600,
  maxHeight: 1600,
};

export const useImagePicker = () => {
  const [picking, setPicking] = useState(false);

  const pick = async ({ source }: PickOptions): Promise<UploadableImage | null> => {
    setPicking(true);
    try {
      const result =
        source === 'camera'
          ? await launchCamera(COMMON_OPTIONS)
          : await launchImageLibrary(COMMON_OPTIONS);

      if (result.didCancel) return null;
      if (result.errorCode) {
        Alert.alert('Could not pick image', result.errorMessage ?? result.errorCode);
        return null;
      }
      const asset = result.assets?.[0];
      if (!asset?.uri || !asset.base64) {
        Alert.alert('Could not pick image', 'Image data was empty.');
        return null;
      }
      return {
        uri: asset.uri,
        base64: asset.base64,
        mimeType: asset.type,
        fileName: asset.fileName ?? undefined,
      };
    } finally {
      setPicking(false);
    }
  };

  return { pick, picking };
};
