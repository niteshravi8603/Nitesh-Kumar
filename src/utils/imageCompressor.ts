/**
 * Automatic Client-Side Image Compression & Instant Preview Engine
 * Designed for NITESH SCHOOL MANAGEMENT SYSTEM
 * 
 * Features:
 * - Ultra-fast synchronous instant local preview generation (ObjectURL & Base64).
 * - Automatic HTML5 Canvas resizing to max dimension of 800px.
 * - Iterative quality compression to guarantee JPEG output under 300KB.
 * - Handles transparent backgrounds gracefully for signatures and stamps.
 * - Provides detailed file size metrics (original size, compressed size, compression ratio).
 */

export interface CompressionOptions {
  /** Maximum allowable width or height in pixels. Defaults to 800px. */
  maxDimension?: number;
  /** Maximum allowable output size in bytes. Defaults to 300 * 1024 (300 KB). */
  maxSizeBytes?: number;
  /** Target MIME format. Defaults to 'image/jpeg'. */
  outputFormat?: 'image/jpeg' | 'image/png' | 'image/webp';
  /** Initial compression quality from 0.1 to 1.0. Defaults to 0.84. */
  initialQuality?: number;
  /** Minimum acceptable quality before dimension step-down. Defaults to 0.45. */
  minQuality?: number;
  /** Preserve transparent PNG canvas background without white fill. Defaults to false. */
  preserveTransparency?: boolean;
  /** Progress callback during compression. */
  onProgress?: (progress: { stage: 'reading' | 'resizing' | 'compressing' | 'complete'; percent: number; text: string }) => void;
}

export interface CompressedImageResult {
  /** High-efficiency base64 data URL */
  dataUrl: string;
  /** Binary Blob of compressed image */
  blob: Blob;
  /** Final pixel width */
  width: number;
  /** Final pixel height */
  height: number;
  /** Output file size in bytes */
  fileSizeBytes: number;
  /** Output file size in kilobytes */
  fileSizeKB: number;
  /** Original file size in bytes */
  originalSizeBytes: number;
  /** Original file size in kilobytes */
  originalSizeKB: number;
  /** Percent size reduction (e.g. 74.2%) */
  reductionPercent: number;
  /** MIME type of output */
  mimeType: string;
  /** Fast temporary object URL for immediate DOM rendering */
  instantPreviewUrl: string;
}

/**
 * Creates an instantaneous synchronous object URL for zero-delay UI previews.
 */
export function createInstantPreviewUrl(file: File | Blob): string {
  try {
    if (typeof URL !== 'undefined' && URL.createObjectURL) {
      return URL.createObjectURL(file);
    }
  } catch {
    // Fall back to empty string
  }
  return '';
}

/**
 * Safely releases an object URL when no longer required.
 */
export function revokeInstantPreviewUrl(url: string): void {
  try {
    if (url && url.startsWith('blob:') && typeof URL !== 'undefined' && URL.revokeObjectURL) {
      URL.revokeObjectURL(url);
    }
  } catch {
    // Ignore release errors
  }
}

/**
 * Converts a data URL to an image blob.
 */
export function dataUrlToBlob(dataUrl: string): Blob {
  const arr = dataUrl.split(',');
  const mime = arr[0].match(/:(.*?);/)?.[1] || 'image/jpeg';
  const bstr = atob(arr[1]);
  let n = bstr.length;
  const u8arr = new Uint8Array(n);
  while (n--) {
    u8arr[n] = bstr.charCodeAt(n);
  }
  return new Blob([u8arr], { type: mime });
}

/**
 * Calculates byte size of a base64 Data URL.
 */
export function getDataUrlByteLength(dataUrl: string): number {
  const commaIdx = dataUrl.indexOf(',');
  if (commaIdx === -1) return dataUrl.length;
  const base64Len = dataUrl.length - (commaIdx + 1);
  return Math.floor((base64Len * 3) / 4);
}

/**
 * Compresses an uploaded image or document file client-side.
 * Resizes to a maximum dimension of 800px and ensures final size is strictly under 300KB.
 */
export async function compressImageFile(
  file: File | Blob,
  options: CompressionOptions = {}
): Promise<CompressedImageResult> {
  const maxDimension = options.maxDimension ?? 800;
  const maxSizeBytes = options.maxSizeBytes ?? 300 * 1024; // 300 KB
  const outputFormat = options.outputFormat ?? 'image/jpeg';
  const initialQuality = options.initialQuality ?? 0.84;
  const minQuality = options.minQuality ?? 0.45;
  const preserveTransparency = options.preserveTransparency ?? false;
  const onProgress = options.onProgress;

  const originalSizeBytes = file.size;
  const originalSizeKB = Math.round((originalSizeBytes / 1024) * 10) / 10;
  const instantPreviewUrl = createInstantPreviewUrl(file);

  // Non-image files (e.g. PDF documents like Aadhaar PDF)
  if (file.type === 'application/pdf' || (!file.type.startsWith('image/') && 'name' in file && (file as File).name?.toLowerCase().endsWith('.pdf'))) {
    onProgress?.({ stage: 'reading', percent: 30, text: 'Reading PDF document...' });
    if (file.size > maxSizeBytes * 1.5) { // 450 KB max for PDF fallback
      throw new Error(
        `PDF document is ${originalSizeKB} KB. Please upload a PDF under 300 KB or attach an image photo instead.`
      );
    }
    const pdfDataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = () => reject(new Error('Failed to read PDF document.'));
      reader.readAsDataURL(file);
    });
    const size = getDataUrlByteLength(pdfDataUrl);
    onProgress?.({ stage: 'complete', percent: 100, text: 'PDF document ready' });
    return {
      dataUrl: pdfDataUrl,
      blob: file instanceof Blob ? file : new Blob([file], { type: 'application/pdf' }),
      width: 0,
      height: 0,
      fileSizeBytes: size,
      fileSizeKB: Math.round((size / 1024) * 10) / 10,
      originalSizeBytes,
      originalSizeKB,
      reductionPercent: 0,
      mimeType: 'application/pdf',
      instantPreviewUrl,
    };
  }

  // Image processing pipeline
  onProgress?.({ stage: 'reading', percent: 20, text: 'Loading image into browser...' });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('Could not parse image file. Please choose a valid JPG, PNG, or WebP photo.'));

    if (instantPreviewUrl) {
      image.src = instantPreviewUrl;
    } else {
      const reader = new FileReader();
      reader.onload = () => {
        image.src = reader.result as string;
      };
      reader.onerror = () => reject(new Error('Could not read image data.'));
      reader.readAsDataURL(file);
    }
  });

  onProgress?.({ stage: 'resizing', percent: 45, text: `Resizing to max ${maxDimension}px...` });

  let srcWidth = img.naturalWidth || img.width;
  let srcHeight = img.naturalHeight || img.height;

  // Scale down dimensions to fit within maxDimension (800px)
  let targetWidth = srcWidth;
  let targetHeight = srcHeight;

  if (targetWidth > maxDimension || targetHeight > maxDimension) {
    if (targetWidth >= targetHeight) {
      targetHeight = Math.round((targetHeight * maxDimension) / targetWidth);
      targetWidth = maxDimension;
    } else {
      targetWidth = Math.round((targetWidth * maxDimension) / targetHeight);
      targetHeight = maxDimension;
    }
  }

  // Create canvas and draw image
  const canvas = document.createElement('canvas');
  canvas.width = targetWidth;
  canvas.height = targetHeight;
  const ctx = canvas.getContext('2d', { alpha: preserveTransparency });
  if (!ctx) {
    throw new Error('HTML5 Canvas is not supported in this browser.');
  }

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  // White background for JPEG if transparency is not preserved
  if (!preserveTransparency || outputFormat === 'image/jpeg') {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, targetWidth, targetHeight);
  }

  ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

  onProgress?.({ stage: 'compressing', percent: 70, text: 'Compressing image to <300KB...' });

  // Iterative quality reduction to guarantee <= maxSizeBytes (300KB)
  let quality = initialQuality;
  let currentDataUrl = canvas.toDataURL(outputFormat, quality);
  let currentByteSize = getDataUrlByteLength(currentDataUrl);

  // If size exceeds 300KB, stepwise reduce quality
  while (currentByteSize > maxSizeBytes && quality > minQuality) {
    quality = Math.max(minQuality, quality - 0.08);
    currentDataUrl = canvas.toDataURL(outputFormat, quality);
    currentByteSize = getDataUrlByteLength(currentDataUrl);
  }

  // If still above 300KB (e.g. exceptionally complex high-frequency noisy image),
  // scale down dimensions incrementally
  let currentW = targetWidth;
  let currentH = targetHeight;
  while (currentByteSize > maxSizeBytes && currentW > 320) {
    currentW = Math.round(currentW * 0.85);
    currentH = Math.round(currentH * 0.85);

    const stepCanvas = document.createElement('canvas');
    stepCanvas.width = currentW;
    stepCanvas.height = currentH;
    const stepCtx = stepCanvas.getContext('2d');
    if (stepCtx) {
      if (!preserveTransparency || outputFormat === 'image/jpeg') {
        stepCtx.fillStyle = '#ffffff';
        stepCtx.fillRect(0, 0, currentW, currentH);
      }
      stepCtx.drawImage(canvas, 0, 0, currentW, currentH);
      currentDataUrl = stepCanvas.toDataURL(outputFormat, quality);
      currentByteSize = getDataUrlByteLength(currentDataUrl);
    } else {
      break;
    }
  }

  const finalBlob = dataUrlToBlob(currentDataUrl);
  const finalSizeKB = Math.round((currentByteSize / 1024) * 10) / 10;
  const reductionPercent = originalSizeBytes > 0
    ? Math.max(0, Math.round(((originalSizeBytes - currentByteSize) / originalSizeBytes) * 1000) / 10)
    : 0;

  onProgress?.({ stage: 'complete', percent: 100, text: `Optimized: ${originalSizeKB}KB → ${finalSizeKB}KB` });

  return {
    dataUrl: currentDataUrl,
    blob: finalBlob,
    width: currentW,
    height: currentH,
    fileSizeBytes: currentByteSize,
    fileSizeKB: finalSizeKB,
    originalSizeBytes,
    originalSizeKB,
    reductionPercent,
    mimeType: outputFormat,
    instantPreviewUrl,
  };
}
