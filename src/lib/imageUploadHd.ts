/**
 * Prepares uploaded images in Ultra-HD for Skyra Holidays brochure covers,
 * hotel cards, and itinerary photos.
 * - Preserves original PNG, WEBP, and JPEG data URLs under 2.5 MB without recompression.
 * - Resizes oversized files cleanly up to 2560px max width at 0.95 quality.
 */
export const ULTRA_HD_MAX_WIDTH = 2560;
export const ULTRA_HD_QUALITY = 0.95;
export const ULTRA_HD_PASSTHROUGH_BYTES = 2.5 * 1024 * 1024;

export async function prepareUltraHdImageDataUrl(
  file: File,
  options?: {
    maxWidth?: number;
    quality?: number;
    passthroughMaxBytes?: number;
  }
): Promise<string> {
  const maxWidth = options?.maxWidth ?? ULTRA_HD_MAX_WIDTH;
  const quality = options?.quality ?? ULTRA_HD_QUALITY;
  const passthroughMaxBytes =
    options?.passthroughMaxBytes ?? ULTRA_HD_PASSTHROUGH_BYTES;

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.onload = () => {
      const dataUrl = reader.result;
      if (typeof dataUrl !== 'string') {
        reject(new Error('Invalid image file result'));
        return;
      }

      const isSupportedDirectFormat =
        file.type === 'image/png' ||
        file.type === 'image/webp' ||
        file.type === 'image/jpeg' ||
        file.type === 'image/jpg' ||
        /^data:image\/(png|webp|jpeg|jpg);/i.test(dataUrl);

      if (isSupportedDirectFormat && file.size <= passthroughMaxBytes) {
        resolve(dataUrl);
        return;
      }

      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image dimensions'));
      img.onload = () => {
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const targetWidth = Math.max(1, Math.round(img.width * scale));
        const targetHeight = Math.max(1, Math.round(img.height * scale));

        const canvas = document.createElement('canvas');
        canvas.width = targetWidth;
        canvas.height = targetHeight;

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(dataUrl);
          return;
        }

        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

        try {
          const outputMime =
            file.type === 'image/webp' ? 'image/webp' : 'image/jpeg';
          resolve(canvas.toDataURL(outputMime, quality));
        } catch {
          resolve(dataUrl);
        }
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });
}
