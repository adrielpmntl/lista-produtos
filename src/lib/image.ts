const MAX_DIMENSION = 1200;
const WEBP_QUALITY = 0.86;
const JPEG_QUALITY = 0.88;

export const SUPPORTED_UPLOAD_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

export function isSupportedUpload(file: Blob): boolean {
  return SUPPORTED_UPLOAD_TYPES.includes(file.type);
}

function canvasToBlob(canvas: HTMLCanvasElement, type: string, quality: number): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, type, quality));
}

function createCanvas(width: number, height: number): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

export async function optimizeImage(source: Blob): Promise<Blob> {
  const bitmap = await createImageBitmap(source);
  const scale = Math.min(1, MAX_DIMENSION / Math.max(bitmap.width, bitmap.height));
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));

  const canvas = createCanvas(width, height);
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Canvas unavailable');
  context.imageSmoothingQuality = 'high';
  context.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  const webp = await canvasToBlob(canvas, 'image/webp', WEBP_QUALITY);
  if (webp && webp.type === 'image/webp') return webp;

  const opaque = createCanvas(width, height);
  const opaqueContext = opaque.getContext('2d');
  if (!opaqueContext) throw new Error('Canvas unavailable');
  opaqueContext.fillStyle = '#ffffff';
  opaqueContext.fillRect(0, 0, width, height);
  opaqueContext.drawImage(canvas, 0, 0);
  const jpeg = await canvasToBlob(opaque, 'image/jpeg', JPEG_QUALITY);
  if (!jpeg) throw new Error('Encoding failed');
  return jpeg;
}

export function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

export async function dataUrlToBlob(dataUrl: string): Promise<Blob> {
  const response = await fetch(dataUrl);
  return response.blob();
}
