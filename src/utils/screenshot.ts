/**
 * Capture and compress screenshot (MV3 service worker-safe using OffscreenCanvas)
 */
export async function captureAndCompressScreenshot(): Promise<string> {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    chrome.tabs.captureVisibleTab({ format: 'png' }, (url) => {
      if (chrome.runtime.lastError) {
        reject(chrome.runtime.lastError);
        return;
      }
      resolve(url as string);
    });
  });

  return compressImageOffscreen(dataUrl, 800, 0.8);
}

/**
 * Compress image using OffscreenCanvas and createImageBitmap (no DOM required)
 */
async function compressImageOffscreen(dataUrl: string, maxWidth: number, quality: number): Promise<string> {
  // Convert data URL to Blob
  const blob = await (await fetch(dataUrl)).blob();
  // Create ImageBitmap from Blob
  const bitmap = await createImageBitmap(blob);

  // Compute target size
  let targetWidth = bitmap.width;
  let targetHeight = bitmap.height;
  if (targetWidth > maxWidth) {
    targetHeight = Math.round((targetHeight * maxWidth) / targetWidth);
    targetWidth = maxWidth;
  }

  // Draw to OffscreenCanvas
  const canvas = new OffscreenCanvas(targetWidth, targetHeight);
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('OffscreenCanvas 2D context unavailable');
  ctx.drawImage(bitmap, 0, 0, targetWidth, targetHeight);

  // Convert to JPEG Blob
  const outBlob = await canvas.convertToBlob({ type: 'image/jpeg', quality });

  // Convert Blob to data URL
  const arrayBuffer = await outBlob.arrayBuffer();
  const base64 = arrayBufferToBase64(arrayBuffer);
  return `data:image/jpeg;base64,${base64}`;
}

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  let binary = '';
  const bytes = new Uint8Array(buffer);
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  // btoa is available in MV3 service workers
  return btoa(binary);
}
