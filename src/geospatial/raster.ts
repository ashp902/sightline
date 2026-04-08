import type { BoundingBox, DemDataset, DemMetadata, ObserverPoint, Point2D } from '@/types';

export function createImageCoordinates(bounds: BoundingBox): [[number, number], [number, number], [number, number], [number, number]] {
  return [
    [bounds.minX, bounds.maxY],
    [bounds.maxX, bounds.maxY],
    [bounds.maxX, bounds.minY],
    [bounds.minX, bounds.minY],
  ];
}

export function lonLatToRasterPixel(lon: number, lat: number, metadata: DemMetadata): Point2D {
  const { minX, minY, maxX, maxY } = metadata.boundsLonLat;
  const x = ((lon - minX) / (maxX - minX)) * (metadata.width - 1);
  const y = ((maxY - lat) / (maxY - minY)) * (metadata.height - 1);
  return { x, y };
}

export function rasterPixelToLonLat(x: number, y: number, metadata: DemMetadata): Point2D {
  const lon = metadata.boundsLonLat.minX + (x / (metadata.width - 1)) * (metadata.boundsLonLat.maxX - metadata.boundsLonLat.minX);
  const lat = metadata.boundsLonLat.maxY - (y / (metadata.height - 1)) * (metadata.boundsLonLat.maxY - metadata.boundsLonLat.minY);
  return { x: lon, y: lat };
}

export function projectObserverToRaster(observer: ObserverPoint, metadata: DemMetadata): ObserverPoint {
  const pixel = lonLatToRasterPixel(observer.lon, observer.lat, metadata);
  return { ...observer, x: pixel.x, y: pixel.y };
}

export function getCellAreaSquareMeters(metadata: DemMetadata): number {
  const centerLat = (metadata.boundsLonLat.minY + metadata.boundsLonLat.maxY) / 2;
  const metersPerDegreeLat = 111_320;
  const metersPerDegreeLon = Math.cos((centerLat * Math.PI) / 180) * 111_320;
  return Math.abs(metadata.resolutionX * metersPerDegreeLon * metadata.resolutionY * metersPerDegreeLat);
}

export function isWithinBounds(point: Point2D, dataset: DemDataset): boolean {
  return point.x >= 0 && point.y >= 0 && point.x < dataset.metadata.width && point.y < dataset.metadata.height;
}
