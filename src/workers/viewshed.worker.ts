import { getCellAreaSquareMeters } from '@/geospatial/raster';
import type { DemDataset, ObserverPoint, ViewshedResult, ViewshedWorkerComplete, ViewshedWorkerProgress } from '@/types';

type WorkerRequest = {
  dem: Pick<DemDataset, 'metadata' | 'elevation' | 'mask'>;
  observer: ObserverPoint;
};

type WorkerResponse = ViewshedResult;

self.onmessage = (event: MessageEvent<WorkerRequest>) => {
  const result = computeViewshed(event.data.dem, event.data.observer);
  const message: ViewshedWorkerComplete = { type: 'complete', result };
  globalThis.postMessage(message, { transfer: [result.visibleMask.buffer, result.hiddenMask.buffer] });
};

function computeViewshed(
  dem: Pick<DemDataset, 'metadata' | 'elevation' | 'mask'>,
  observer: ObserverPoint,
): WorkerResponse {
  const width = dem.metadata.width;
  const height = dem.metadata.height;
  const visibleMask = new Uint8Array(width * height);
  const hiddenMask = new Uint8Array(width * height);
  const cellArea = getCellAreaSquareMeters(dem.metadata);
  const observerX = Math.round(observer.x);
  const observerY = Math.round(observer.y);
  const observerIndex = observerY * width + observerX;
  const observerGround = dem.elevation[observerIndex] ?? 0;
  const observerElevation = observerGround + observer.observerHeight;
  const metersPerCellX = Math.max(
    0.01,
    Math.abs((dem.metadata.boundsLonLat.maxX - dem.metadata.boundsLonLat.minX) * 111_320 * Math.cos((observer.lat * Math.PI) / 180) / width),
  );
  const metersPerCellY = Math.max(
    0.01,
    Math.abs((dem.metadata.boundsLonLat.maxY - dem.metadata.boundsLonLat.minY) * 111_320 / height),
  );
  const radiusPixelsX = Math.ceil(observer.maxDistance / metersPerCellX);
  const radiusPixelsY = Math.ceil(observer.maxDistance / metersPerCellY);
  const minX = Math.max(0, observerX - radiusPixelsX);
  const maxX = Math.min(width - 1, observerX + radiusPixelsX);
  const minY = Math.max(0, observerY - radiusPixelsY);
  const maxY = Math.min(height - 1, observerY + radiusPixelsY);
  const candidateWindowCells = (maxX - minX + 1) * (maxY - minY + 1);
  const targetSampleBudget = 180_000;
  const stride = Math.max(1, Math.ceil(Math.sqrt(candidateWindowCells / targetSampleBudget)));
  const totalSampleRows = Math.max(1, Math.ceil((maxY - minY + 1) / stride));
  let rowsProcessed = 0;
  let lastPercentReported = -1;

  let visibleArea = 0;
  let hiddenArea = 0;
  let analyzedCellCount = 0;

  postProgress(1, `Preparing analysis window (${candidateWindowCells.toLocaleString()} candidate cells)`);

  for (let y = minY; y <= maxY; y += stride) {
    for (let x = minX; x <= maxX; x += stride) {
      const sampleIndex = y * width + x;
      if (dem.mask[sampleIndex] === 0) {
        continue;
      }

      const result = evaluateCellVisibility(
        x,
        y,
        dem,
        observerX,
        observerY,
        observerElevation,
        observer.targetHeight,
        observer.maxDistance,
        metersPerCellX,
        metersPerCellY,
      );

      if (!result.inRange) {
        continue;
      }

      fillSampleBlock(
        x,
        y,
        stride,
        width,
        height,
        dem.mask,
        visibleMask,
        hiddenMask,
        observerX,
        observerY,
        observer.maxDistance,
        metersPerCellX,
        metersPerCellY,
        result.blocked,
      );
    }

    rowsProcessed += 1;
    const percent = Math.max(1, Math.min(92, Math.round((rowsProcessed / totalSampleRows) * 88) + 4));
    if (percent !== lastPercentReported) {
      lastPercentReported = percent;
      postProgress(percent, `Tracing sight lines (${rowsProcessed}/${totalSampleRows} rows)`);
    }
  }

  postProgress(94, 'Summarizing visibility totals');
  for (let y = minY; y <= maxY; y += 1) {
    for (let x = minX; x <= maxX; x += 1) {
      const index = y * width + x;
      if (dem.mask[index] === 0 || (!visibleMask[index] && !hiddenMask[index])) {
        continue;
      }
      analyzedCellCount += 1;
      if (visibleMask[index]) {
        visibleArea += cellArea;
      } else if (hiddenMask[index]) {
        hiddenArea += cellArea;
      }
    }
  }

  postProgress(100, 'Done');
  return {
    observerId: observer.id,
    width,
    height,
    visibleMask,
    hiddenMask,
    stats: {
      visibleArea,
      hiddenArea,
      percentVisible: analyzedCellCount === 0 ? 0 : (visibleArea / (visibleArea + hiddenArea || 1)) * 100,
      analyzedCellCount,
    },
  };
}

function postProgress(percent: number, phase: string) {
  const message: ViewshedWorkerProgress = {
    type: 'progress',
    percent,
    phase,
  };
  globalThis.postMessage(message);
}

function evaluateCellVisibility(
  x: number,
  y: number,
  dem: Pick<DemDataset, 'metadata' | 'elevation' | 'mask'>,
  observerX: number,
  observerY: number,
  observerElevation: number,
  targetHeight: number,
  maxDistance: number,
  metersPerCellX: number,
  metersPerCellY: number,
): { inRange: boolean; blocked: boolean } {
  const width = dem.metadata.width;
  const index = y * width + x;
  const dx = x - observerX;
  const dy = y - observerY;
  const distance = Math.sqrt((dx * metersPerCellX) ** 2 + (dy * metersPerCellY) ** 2);

  if (distance > maxDistance) {
    return { inRange: false, blocked: false };
  }

  if (x === observerX && y === observerY) {
    return { inRange: true, blocked: false };
  }

  const targetElevation = dem.elevation[index] + targetHeight;
  const targetSlope = (targetElevation - observerElevation) / Math.max(distance, 0.0001);

  let lineX = observerX;
  let lineY = observerY;
  const deltaX = Math.abs(x - observerX);
  const deltaY = Math.abs(y - observerY);
  const stepX = observerX < x ? 1 : -1;
  const stepY = observerY < y ? 1 : -1;
  let error = deltaX - deltaY;

  // Bresenham traversal keeps the ray walk integer-based and avoids duplicate rounded samples.
  while (!(lineX === x && lineY === y)) {
    const doubleError = error * 2;
    if (doubleError > -deltaY) {
      error -= deltaY;
      lineX += stepX;
    }
    if (doubleError < deltaX) {
      error += deltaX;
      lineY += stepY;
    }

    if (lineX === x && lineY === y) {
      break;
    }

    const sampleIndex = lineY * width + lineX;
    if (dem.mask[sampleIndex] === 0) {
      continue;
    }

    const sampleDistance = Math.sqrt(((lineX - observerX) * metersPerCellX) ** 2 + ((lineY - observerY) * metersPerCellY) ** 2);
    const sampleSlope = (dem.elevation[sampleIndex] - observerElevation) / Math.max(sampleDistance, 0.0001);
    if (sampleSlope > targetSlope) {
      return { inRange: true, blocked: true };
    }
  }

  return { inRange: true, blocked: false };
}

function fillSampleBlock(
  sampleX: number,
  sampleY: number,
  stride: number,
  width: number,
  height: number,
  demMask: Uint8Array,
  visibleMask: Uint8Array,
  hiddenMask: Uint8Array,
  observerX: number,
  observerY: number,
  maxDistance: number,
  metersPerCellX: number,
  metersPerCellY: number,
  blocked: boolean,
) {
  const maxBlockX = Math.min(width - 1, sampleX + stride - 1);
  const maxBlockY = Math.min(height - 1, sampleY + stride - 1);

  for (let y = sampleY; y <= maxBlockY; y += 1) {
    for (let x = sampleX; x <= maxBlockX; x += 1) {
      const index = y * width + x;
      if (demMask[index] === 0) {
        continue;
      }
      const distance = Math.sqrt(((x - observerX) * metersPerCellX) ** 2 + ((y - observerY) * metersPerCellY) ** 2);
      if (distance > maxDistance) {
        continue;
      }
      if (blocked) {
        hiddenMask[index] = 1;
        visibleMask[index] = 0;
      } else {
        visibleMask[index] = 1;
        hiddenMask[index] = 0;
      }
    }
  }
}
