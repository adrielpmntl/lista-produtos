import { useEffect, useState } from 'react';
import { loadImageUrl } from '../lib/imageCache';
import type { ImageValue } from '../types/product';
import { useObjectUrl } from './useObjectUrl';

interface RemoteImage {
  path: string;
  url: string | null;
  failed: boolean;
}

export function useImageUrl(image: ImageValue): { url: string | null; failed: boolean } {
  const blobUrl = useObjectUrl(image instanceof Blob ? image : null);
  const [remote, setRemote] = useState<RemoteImage | null>(null);

  useEffect(() => {
    if (typeof image !== 'string') return;
    let active = true;
    loadImageUrl(image)
      .then((url) => {
        if (active) setRemote({ path: image, url, failed: false });
      })
      .catch(() => {
        if (active) setRemote({ path: image, url: null, failed: true });
      });
    return () => {
      active = false;
    };
  }, [image]);

  if (image instanceof Blob) return { url: blobUrl, failed: false };
  if (typeof image === 'string' && remote?.path === image) return { url: remote.url, failed: remote.failed };
  return { url: null, failed: false };
}
