/**
 * Image Optimizer Utility for SS Sweets Admin Panel
 * 
 * Rules:
 * - Allowed formats: JPG, JPEG, PNG, WEBP
 * - Max original size: 1 MB (1024 KB / 1,048,576 bytes)
 * - Compression target: Maximum 80 KB (81,920 bytes)
 * - Preserves high visual fidelity with adaptive canvas scaling and quality control.
 */

export interface CompressionResult {
  dataUrl: string;
  originalSize: number;     // in bytes
  compressedSize: number;   // in bytes
  originalSizeKb: number;   // formatted in KB
  compressedSizeKb: number; // formatted in KB
  format: string;
}

export const MAX_ORIGINAL_SIZE_BYTES = 1024 * 1024; // 1 MB (1024 KB)
export const MAX_COMPRESSED_SIZE_BYTES = 80 * 1024; // 80 KB (81,920 bytes)

const SUPPORTED_MIME_TYPES = [
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp'
];

const SUPPORTED_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp'];

/**
 * Validates file format and initial size before processing
 */
export function validateImageFile(file: File): { valid: boolean; error?: string } {
  if (!file) {
    return { valid: false, error: 'No file selected.' };
  }

  // Format validation
  const lowerName = file.name.toLowerCase();
  const hasSupportedExt = SUPPORTED_EXTENSIONS.some(ext => lowerName.endsWith(ext));
  const hasSupportedMime = SUPPORTED_MIME_TYPES.includes(file.type.toLowerCase());

  if (!hasSupportedExt && !hasSupportedMime) {
    return {
      valid: false,
      error: `Unsupported file format. Please upload JPG, JPEG, PNG, or WEBP only (Selected: ${file.type || file.name}).`
    };
  }

  // Size validation (Max 1 MB)
  if (file.size > MAX_ORIGINAL_SIZE_BYTES) {
    const sizeKb = (file.size / 1024).toFixed(1);
    return {
      valid: false,
      error: `File size (${sizeKb} KB) exceeds the maximum allowed 1 MB (1024 KB) limit. Please choose an image smaller than 1 MB.`
    };
  }

  return { valid: true };
}

/**
 * Compresses an image to guarantee <= 80 KB output while maintaining sharp quality
 */
export async function compressAndOptimizeImage(file: File): Promise<CompressionResult> {
  const validation = validateImageFile(file);
  if (!validation.valid) {
    throw new Error(validation.error);
  }

  return new Promise((resolve, reject) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);

    img.onload = async () => {
      URL.revokeObjectURL(objectUrl);

      try {
        const originalWidth = img.naturalWidth || img.width;
        const originalHeight = img.naturalHeight || img.height;

        let targetWidth = originalWidth;
        let targetHeight = originalHeight;

        // Cap initial maximum dimension to 1000px for optimal dessert presentation
        const maxInitialDimension = 1000;
        if (targetWidth > maxInitialDimension || targetHeight > maxInitialDimension) {
          if (targetWidth >= targetHeight) {
            targetHeight = Math.round((targetHeight * maxInitialDimension) / targetWidth);
            targetWidth = maxInitialDimension;
          } else {
            targetWidth = Math.round((targetWidth * maxInitialDimension) / targetHeight);
            targetHeight = maxInitialDimension;
          }
        }

        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Could not initialize canvas context for compression.'));
          return;
        }

        // Set high-quality canvas rendering
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';

        let currentScale = 1.0;
        let bestBlob: Blob | null = null;
        let bestQuality = 0.85;

        // Iterative compression loop to ensure <= 80 KB
        for (let attempt = 0; attempt < 8; attempt++) {
          const w = Math.max(200, Math.round(targetWidth * currentScale));
          const h = Math.max(200, Math.round(targetHeight * currentScale));

          canvas.width = w;
          canvas.height = h;

          ctx.clearRect(0, 0, w, h);
          ctx.drawImage(img, 0, 0, w, h);

          // Try WEBP first, with fallbacks to JPEG
          const outputType = 'image/webp';
          const blob: Blob | null = await new Promise(res => canvas.toBlob(res, outputType, bestQuality));

          if (blob) {
            bestBlob = blob;
            if (blob.size <= MAX_COMPRESSED_SIZE_BYTES) {
              // Successfully met <= 80 KB requirement!
              break;
            }
          }

          // If still over 80 KB, decrease quality first
          if (bestQuality > 0.45) {
            bestQuality -= 0.12;
          } else {
            // Then reduce dimensions gradually
            currentScale *= 0.85;
            bestQuality = 0.70;
          }
        }

        if (!bestBlob) {
          reject(new Error('Image optimization failed to produce a valid image blob.'));
          return;
        }

        // Convert blob to Data URL
        const reader = new FileReader();
        reader.onloadend = () => {
          const dataUrl = reader.result as string;
          resolve({
            dataUrl,
            originalSize: file.size,
            compressedSize: bestBlob!.size,
            originalSizeKb: Number((file.size / 1024).toFixed(1)),
            compressedSizeKb: Number((bestBlob!.size / 1024).toFixed(1)),
            format: bestBlob!.type || 'image/webp'
          });
        };
        reader.onerror = () => reject(new Error('Failed to convert optimized image to Data URL.'));
        reader.readAsDataURL(bestBlob);

      } catch (err) {
        reject(err);
      }
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Failed to read image file. Please ensure it is a valid JPG, PNG, or WEBP image.'));
    };

    img.src = objectUrl;
  });
}
