import type { DemDataset, DemMetadata, ViewshedResult } from '@/types';

function clampByte(value: number): number {
  return Math.max(0, Math.min(255, Math.round(value)));
}

function createCanvas(width: number, height: number): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

export function buildRasterVisualizations(
  elevation: Float32Array,
  mask: Uint8Array,
  metadata: DemMetadata,
): DemDataset['visualization'] {
  const canvas = createCanvas(metadata.width, metadata.height);
  const terrainCanvas = createCanvas(metadata.width, metadata.height);
  const ctx = canvas.getContext('2d')!;
  const terrainCtx = terrainCanvas.getContext('2d')!;
  const image = ctx.createImageData(metadata.width, metadata.height);
  const terrainImage = terrainCtx.createImageData(metadata.width, metadata.height);

  let min = Number.POSITIVE_INFINITY;
  let max = Number.NEGATIVE_INFINITY;
  for (let i = 0; i < elevation.length; i += 1) {
    if (mask[i] === 0) {
      continue;
    }
    min = Math.min(min, elevation[i]);
    max = Math.max(max, elevation[i]);
  }
  const range = Math.max(1, max - min);

  for (let i = 0; i < elevation.length; i += 1) {
    const offset = i * 4;
    if (mask[i] === 0) {
      image.data[offset + 3] = 0;
      terrainImage.data[offset + 3] = 0;
      continue;
    }
    const normalized = (elevation[i] - min) / range;
    const gray = clampByte(normalized * 255);
    image.data[offset] = gray;
    image.data[offset + 1] = gray;
    image.data[offset + 2] = gray;
    image.data[offset + 3] = 255;

    const terrainColor = elevationColorRamp(normalized);
    terrainImage.data[offset] = terrainColor[0];
    terrainImage.data[offset + 1] = terrainColor[1];
    terrainImage.data[offset + 2] = terrainColor[2];
    terrainImage.data[offset + 3] = 255;
  }

  ctx.putImageData(image, 0, 0);
  terrainCtx.putImageData(terrainImage, 0, 0);
  return {
    grayscaleDataUrl: canvas.toDataURL('image/png'),
    terrainDataUrl: terrainCanvas.toDataURL('image/png'),
  };
}

function elevationColorRamp(value: number): [number, number, number] {
  if (value < 0.3) {
    return [clampByte(50 + value * 90), clampByte(70 + value * 90), clampByte(40 + value * 40)];
  }
  if (value < 0.65) {
    return [clampByte(105 + value * 70), clampByte(110 + value * 50), clampByte(55 + value * 20)];
  }
  return [clampByte(180 + value * 60), clampByte(170 + value * 50), clampByte(160 + value * 70)];
}

export function buildViewshedOverlay(
  visibleMask: Uint8Array,
  hiddenMask: Uint8Array,
  width: number,
  height: number,
): Pick<ViewshedResult, 'imageDataUrl' | 'visibleOnlyDataUrl'> {
  // Cap overlay raster size so display encoding does not dominate large analyses.
  const maxOutputSide = 1536;
  const scale = Math.min(1, maxOutputSide / Math.max(width, height));
  const outputWidth = Math.max(1, Math.round(width * scale));
  const outputHeight = Math.max(1, Math.round(height * scale));
  const canvas = createCanvas(outputWidth, outputHeight);
  const visibleOnlyCanvas = createCanvas(outputWidth, outputHeight);
  const ctx = canvas.getContext('2d')!;
  const visibleCtx = visibleOnlyCanvas.getContext('2d')!;
  const image = ctx.createImageData(outputWidth, outputHeight);
  const visibleImage = visibleCtx.createImageData(outputWidth, outputHeight);
  const sampleScaleX = width / outputWidth;
  const sampleScaleY = height / outputHeight;

  for (let y = 0; y < outputHeight; y += 1) {
    for (let x = 0; x < outputWidth; x += 1) {
      const sourceX = Math.min(width - 1, Math.floor((x + 0.5) * sampleScaleX));
      const sourceY = Math.min(height - 1, Math.floor((y + 0.5) * sampleScaleY));
      const sourceIndex = sourceY * width + sourceX;
      const offset = (y * outputWidth + x) * 4;

      if (visibleMask[sourceIndex]) {
        image.data[offset] = 42;
        image.data[offset + 1] = 181;
        image.data[offset + 2] = 80;
        image.data[offset + 3] = 130;
        visibleImage.data[offset] = 42;
        visibleImage.data[offset + 1] = 181;
        visibleImage.data[offset + 2] = 80;
        visibleImage.data[offset + 3] = 150;
      } else if (hiddenMask[sourceIndex]) {
        image.data[offset] = 204;
        image.data[offset + 1] = 59;
        image.data[offset + 2] = 59;
        image.data[offset + 3] = 100;
      }
    }
  }

  ctx.putImageData(image, 0, 0);
  visibleCtx.putImageData(visibleImage, 0, 0);
  return {
    imageDataUrl: canvas.toDataURL('image/png'),
    visibleOnlyDataUrl: visibleOnlyCanvas.toDataURL('image/png'),
  };
}
