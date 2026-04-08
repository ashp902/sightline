import { fromArrayBuffer } from 'geotiff';
import { bboxToLonLat, inferCrsFromGeoKeys } from '@/geospatial/crs';
import { buildRasterVisualizations } from '@/geospatial/rendering';
import type { DemDataset } from '@/types';

export async function loadDemFromFile(source: { name: string; buffer: ArrayBuffer }): Promise<DemDataset> {
  const tiff = await fromArrayBuffer(source.buffer);
  const image = await tiff.getImage();

  const width = image.getWidth();
  const height = image.getHeight();
  const rasters = await image.readRasters({ interleave: true, pool: null });
  const bbox = image.getBoundingBox();
  const geoKeys = image.getGeoKeys();
  const noDataValueRaw = image.getGDALNoData();
  const noDataValue = noDataValueRaw === null ? null : Number(noDataValueRaw);
  const crs = inferCrsFromGeoKeys(geoKeys);
  const bounds = {
    minX: bbox[0],
    minY: bbox[1],
    maxX: bbox[2],
    maxY: bbox[3],
  };
  const boundsLonLat = bboxToLonLat(bounds, crs);
  const resolution = image.getResolution();
  const elevation = new Float32Array(width * height);
  const mask = new Uint8Array(width * height);

  for (let i = 0; i < width * height; i += 1) {
    const value = Number(rasters[i]);
    const valid = Number.isFinite(value) && (noDataValue === null || value !== noDataValue);
    elevation[i] = valid ? value : 0;
    mask[i] = valid ? 1 : 0;
  }

  const metadata = {
    fileName: source.name,
    width,
    height,
    resolutionX: Math.abs(Number(resolution[0] ?? (bounds.maxX - bounds.minX) / width)),
    resolutionY: Math.abs(Number(resolution[1] ?? (bounds.maxY - bounds.minY) / height)),
    bounds,
    boundsLonLat,
    noDataValue,
    crs,
  };

  return {
    metadata,
    elevation,
    mask,
    visualization: buildRasterVisualizations(elevation, mask, metadata),
  };
}

export function createSampleDem(): DemDataset {
  const width = 192;
  const height = 192;
  const elevation = new Float32Array(width * height);
  const mask = new Uint8Array(width * height);

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const index = y * width + x;
      const dx = (x - width / 2) / width;
      const dy = (y - height / 2) / height;
      const ridge = Math.sin(x / 12) * 90 + Math.cos(y / 17) * 65;
      const hill = Math.exp(-(dx * dx * 18 + dy * dy * 18)) * 500;
      const saddle = Math.sin((x + y) / 22) * 30;
      elevation[index] = 850 + ridge + hill + saddle;
      mask[index] = 1;
    }
  }

  const metadata = {
    fileName: 'sample-hills.tif',
    width,
    height,
    resolutionX: 0.00045,
    resolutionY: 0.00045,
    bounds: {
      minX: -122.55,
      minY: 37.55,
      maxX: -122.4636,
      maxY: 37.6364,
    },
    boundsLonLat: {
      minX: -122.55,
      minY: 37.55,
      maxX: -122.4636,
      maxY: 37.6364,
    },
    noDataValue: null,
    crs: {
      code: 'EPSG:4326',
      proj4: null,
      label: 'EPSG:4326',
    },
  };

  return {
    metadata,
    elevation,
    mask,
    visualization: buildRasterVisualizations(elevation, mask, metadata),
  };
}
