import type { ImagePixelSource } from '../domain/pattern';

export type LoadedImage = {
  name: string;
  width: number;
  height: number;
  objectUrl: string;
  pixels: ImagePixelSource;
};

export type ResizePlan = {
  width: number;
  height: number;
  scale: number;
  resized: boolean;
};

export function planImageResize(width: number, height: number, maxPixels = 3_000_000): ResizePlan {
  const pixels = width * height;
  if (pixels <= maxPixels) {
    return { width, height, scale: 1, resized: false };
  }

  const scale = Math.sqrt(maxPixels / pixels);
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
    scale,
    resized: true
  };
}

export async function loadImageFile(file: File): Promise<LoadedImage> {
  const objectUrl = URL.createObjectURL(file);
  const image = new Image();
  image.decoding = 'async';
  image.src = objectUrl;
  await image.decode();

  const plan = planImageResize(image.naturalWidth, image.naturalHeight);
  const canvas = document.createElement('canvas');
  canvas.width = plan.width;
  canvas.height = plan.height;
  const context = canvas.getContext('2d');
  if (!context) {
    URL.revokeObjectURL(objectUrl);
    throw new Error('Canvas 2D context is unavailable.');
  }

  context.drawImage(image, 0, 0, plan.width, plan.height);
  const imageData = context.getImageData(0, 0, plan.width, plan.height);

  return {
    name: file.name,
    width: image.naturalWidth,
    height: image.naturalHeight,
    objectUrl,
    pixels: {
      width: plan.width,
      height: plan.height,
      pixels: imageData.data
    }
  };
}
