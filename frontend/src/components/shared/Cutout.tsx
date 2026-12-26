import { useEffect, useRef, useState } from 'react';
import { cutoutBitmap, type CutoutCrop } from '../../lib/cutout';

interface CutoutProps {
  src: string;
  crop: CutoutCrop;
  /** Where the floor starts, as a fraction of the photo's height, if the crop shows it. */
  floor?: number;
  alt: string;
  /** Called once the picture is on screen, so the caller can fade it in. */
  onShow?: () => void;
}

/**
 * A studio photo with its backdrop removed, drawn on a canvas. Renders nothing while the cut-out is
 * being made; where the browser cannot make one, shows the photo as it is instead.
 */
export function Cutout({ src, crop, floor, alt, onShow }: CutoutProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [bitmap, setBitmap] = useState<ImageBitmap | null>(null);
  const [failed, setFailed] = useState(false);
  const { x, y, w, h } = crop;

  useEffect(() => {
    let live = true;
    cutoutBitmap(src, { x, y, w, h }, floor).then(
      (made) => live && setBitmap(made),
      () => live && setFailed(true),
    );
    return () => {
      live = false;
    };
  }, [src, x, y, w, h, floor]);

  useEffect(() => {
    const ctx = bitmap && canvas.current?.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, bitmap.width, bitmap.height);
    ctx.drawImage(bitmap, 0, 0);
    onShow?.();
  }, [bitmap, onShow]);

  if (failed) return <img src={src} alt={alt} decoding="async" onLoad={onShow} />;
  if (!bitmap) return null;
  return (
    <canvas ref={canvas} width={bitmap.width} height={bitmap.height} role="img" aria-label={alt} />
  );
}
