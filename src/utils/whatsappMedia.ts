function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Failed to load image'));
    img.src = src;
  });
}

export async function imageSrcToPngBlob(imageSrc: string): Promise<Blob | null> {
  try {
    const img = await loadImage(imageSrc);
    const canvas = document.createElement('canvas');
    canvas.width = img.naturalWidth || img.width || 800;
    canvas.height = img.naturalHeight || img.height || 600;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((blob) => resolve(blob), 'image/png')
    );
  } catch {
    return null;
  }
}

export async function copyImageToClipboard(imageSrc: string): Promise<boolean> {
  if (
    typeof navigator === 'undefined' ||
    !navigator.clipboard ||
    typeof ClipboardItem === 'undefined'
  ) {
    return false;
  }
  const pngBlob = await imageSrcToPngBlob(imageSrc);
  if (!pngBlob) return false;
  try {
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': pngBlob })]);
    return true;
  } catch {
    return false;
  }
}

export async function canShareImageWithText(imageSrc: string): Promise<boolean> {
  if (typeof navigator === 'undefined' || !navigator.share || !navigator.canShare) {
    return false;
  }
  const pngBlob = await imageSrcToPngBlob(imageSrc);
  if (!pngBlob) return false;
  try {
    const file = new File([pngBlob], 'dxf-order-design.png', { type: 'image/png' });
    return navigator.canShare({ files: [file], text: 'Order' });
  } catch {
    return false;
  }
}

export async function shareImageAndText(
  imageSrc: string,
  text: string,
  title = 'DXF Custom Files Order'
): Promise<boolean> {
  if (typeof navigator === 'undefined' || !navigator.share) return false;
  const pngBlob = await imageSrcToPngBlob(imageSrc);
  if (!pngBlob) return false;
  try {
    const file = new File([pngBlob], 'dxf-order-design.png', { type: 'image/png' });
    if (navigator.canShare && !navigator.canShare({ files: [file], text })) {
      return false;
    }
    await navigator.share({
      title,
      text,
      files: [file],
    });
    return true;
  } catch {
    return false;
  }
}
