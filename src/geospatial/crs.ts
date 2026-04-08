import proj4 from 'proj4';
import type { BoundingBox, CrsInfo, Point2D } from '@/types';

const EPSG_DEFS: Record<string, string> = {
  'EPSG:4326': '+proj=longlat +datum=WGS84 +no_defs',
  'EPSG:3857': '+proj=merc +a=6378137 +b=6378137 +lat_ts=0.0 +lon_0=0.0 +x_0=0.0 +y_0=0 +k=1.0 +units=m +nadgrids=@null +wktext +no_defs',
};

Object.entries(EPSG_DEFS).forEach(([key, value]) => {
  if (!proj4.defs(key)) {
    proj4.defs(key, value);
  }
});

export function normalizeCrs(code: string | null, wkt?: string | null): CrsInfo {
  if (code && EPSG_DEFS[code]) {
    return { code, proj4: EPSG_DEFS[code], label: code };
  }

  if (code && proj4.defs(code)) {
    return { code, proj4: proj4.defs(code) as unknown as string, label: code };
  }

  if (wkt) {
    return { code: null, proj4: wkt, label: 'Custom WKT/Proj' };
  }

  return { code: 'EPSG:4326', proj4: EPSG_DEFS['EPSG:4326'], label: 'EPSG:4326' };
}

export function inferCrsFromGeoKeys(geoKeys: Record<string, number | string> | null | undefined): CrsInfo {
  const projected = geoKeys?.ProjectedCSTypeGeoKey;
  const geographic = geoKeys?.GeographicTypeGeoKey;

  if (typeof projected === 'number' && projected > 0) {
    return normalizeCrs(`EPSG:${projected}`);
  }

  if (typeof geographic === 'number' && geographic > 0) {
    return normalizeCrs(`EPSG:${geographic}`);
  }

  return normalizeCrs('EPSG:4326');
}

export function toLonLat(point: Point2D, crs: CrsInfo): Point2D {
  if (!crs.code || crs.code === 'EPSG:4326') {
    return point;
  }

  const transformer = proj4(crs.code, 'EPSG:4326');
  const [x, y] = transformer.forward([point.x, point.y]);
  return { x, y };
}

export function fromLonLat(point: Point2D, crs: CrsInfo): Point2D {
  if (!crs.code || crs.code === 'EPSG:4326') {
    return point;
  }

  const transformer = proj4('EPSG:4326', crs.code);
  const [x, y] = transformer.forward([point.x, point.y]);
  return { x, y };
}

export function bboxToLonLat(bounds: BoundingBox, crs: CrsInfo): BoundingBox {
  const sw = toLonLat({ x: bounds.minX, y: bounds.minY }, crs);
  const ne = toLonLat({ x: bounds.maxX, y: bounds.maxY }, crs);
  return {
    minX: Math.min(sw.x, ne.x),
    minY: Math.min(sw.y, ne.y),
    maxX: Math.max(sw.x, ne.x),
    maxY: Math.max(sw.y, ne.y),
  };
}
