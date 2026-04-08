import { useEffect, useMemo, useRef, useState } from 'react';
import maplibregl, { LngLatBoundsLike, Map } from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { createImageCoordinates } from '@/geospatial/raster';
import type { DemDataset, ObserverPoint, ViewshedResult } from '@/types';

type Props = {
  dem: DemDataset | null;
  observers: ObserverPoint[];
  viewsheds: Record<string, ViewshedResult>;
  selectedObserverId: string | null;
  rasterMode: 'terrain' | 'grayscale';
  showVisibleOnly: boolean;
  combinedMode: boolean;
  onMapClick: (lon: number, lat: number) => void;
  onCoordinateHover: (value: { lon: number; lat: number } | null) => void;
};

const DEM_SOURCE = 'dem-source';
const DEM_LAYER = 'dem-layer';
const OVERLAY_SOURCE = 'overlay-source';
const OVERLAY_LAYER = 'overlay-layer';
const OBSERVER_SOURCE = 'observer-source';
const OBSERVER_LAYER = 'observer-layer';

export function MapView(props: Props) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<Map | null>(null);
  const [mapReady, setMapReady] = useState(false);
  const clickHandlerRef = useRef(props.onMapClick);
  const hoverHandlerRef = useRef(props.onCoordinateHover);

  useEffect(() => {
    clickHandlerRef.current = props.onMapClick;
    hoverHandlerRef.current = props.onCoordinateHover;
  }, [props.onCoordinateHover, props.onMapClick]);

  const combinedOverlay = useMemo(() => {
    if (!props.dem) {
      return null;
    }
    const active = props.observers.filter((observer) => observer.showViewshed && props.viewsheds[observer.id]);
    if (active.length === 0) {
      return null;
    }
    const shouldCombine = props.combinedMode || active.length > 1;
    if (!shouldCombine) {
      const selected = props.selectedObserverId ? props.viewsheds[props.selectedObserverId] : null;
      return selected ? (props.showVisibleOnly ? selected.visibleOnlyDataUrl : selected.imageDataUrl) ?? null : null;
    }

    const width = props.dem.metadata.width;
    const height = props.dem.metadata.height;
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d')!;
    const image = ctx.createImageData(width, height);

    active.forEach((observer) => {
      const result = props.viewsheds[observer.id];
      for (let i = 0; i < result.visibleMask.length; i += 1) {
        const offset = i * 4;
        if (result.visibleMask[i]) {
          image.data[offset] = 42;
          image.data[offset + 1] = 181;
          image.data[offset + 2] = 80;
          image.data[offset + 3] = 160;
        } else if (!props.showVisibleOnly && result.hiddenMask[i] && image.data[offset + 3] === 0) {
          image.data[offset] = 204;
          image.data[offset + 1] = 59;
          image.data[offset + 2] = 59;
          image.data[offset + 3] = 90;
        }
      }
    });

    ctx.putImageData(image, 0, 0);
    return canvas.toDataURL('image/png');
  }, [props.combinedMode, props.dem, props.observers, props.selectedObserverId, props.showVisibleOnly, props.viewsheds]);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) {
      return;
    }

    const map = new maplibregl.Map({
      container: containerRef.current,
      style: {
        version: 8,
        sources: {},
        layers: [
          {
            id: 'background',
            type: 'background',
            paint: {
              'background-color': '#0f172a',
            },
          },
        ],
      },
      center: [-122.5, 37.6],
      zoom: 10,
    });

    map.addControl(new maplibregl.NavigationControl(), 'top-right');
    map.on('click', (event) => clickHandlerRef.current(event.lngLat.lng, event.lngLat.lat));
    map.on('mousemove', (event) => hoverHandlerRef.current({ lon: event.lngLat.lng, lat: event.lngLat.lat }));
    map.on('mouseout', () => hoverHandlerRef.current(null));
    map.on('load', () => setMapReady(true));
    mapRef.current = map;

    return () => {
      hoverHandlerRef.current(null);
      setMapReady(false);
      map.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady || !props.dem) {
      return;
    }

    const imageUrl = props.rasterMode === 'terrain' ? props.dem.visualization.terrainDataUrl : props.dem.visualization.grayscaleDataUrl;
    const coordinates = createImageCoordinates(props.dem.metadata.boundsLonLat);
    if (map.getSource(DEM_SOURCE)) {
      (map.getSource(DEM_SOURCE) as maplibregl.ImageSource).updateImage({ url: imageUrl, coordinates });
    } else {
      map.addSource(DEM_SOURCE, { type: 'image', url: imageUrl, coordinates });
      map.addLayer({ id: DEM_LAYER, type: 'raster', source: DEM_SOURCE, paint: { 'raster-opacity': 0.85 } });
    }

    map.fitBounds([
      [props.dem.metadata.boundsLonLat.minX, props.dem.metadata.boundsLonLat.minY],
      [props.dem.metadata.boundsLonLat.maxX, props.dem.metadata.boundsLonLat.maxY],
    ] as LngLatBoundsLike, { padding: 40, duration: 0 });
  }, [mapReady, props.dem, props.rasterMode]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady || !props.dem) {
      return;
    }

    const coordinates = createImageCoordinates(props.dem.metadata.boundsLonLat);
    if (!combinedOverlay) {
      if (map.getLayer(OVERLAY_LAYER)) {
        map.removeLayer(OVERLAY_LAYER);
      }
      if (map.getSource(OVERLAY_SOURCE)) {
        map.removeSource(OVERLAY_SOURCE);
      }
      return;
    }

    if (map.getSource(OVERLAY_SOURCE)) {
      (map.getSource(OVERLAY_SOURCE) as maplibregl.ImageSource).updateImage({ url: combinedOverlay, coordinates });
    } else {
      map.addSource(OVERLAY_SOURCE, { type: 'image', url: combinedOverlay, coordinates });
      map.addLayer({ id: OVERLAY_LAYER, type: 'raster', source: OVERLAY_SOURCE, paint: { 'raster-opacity': 1 } });
    }
  }, [combinedOverlay, mapReady, props.dem]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) {
      return;
    }
    const data = {
      type: 'FeatureCollection' as const,
      features: props.observers.map((observer) => ({
        type: 'Feature' as const,
        properties: {
          id: observer.id,
          name: observer.name,
          selected: observer.id === props.selectedObserverId,
        },
        geometry: {
          type: 'Point' as const,
          coordinates: [observer.lon, observer.lat],
        },
      })),
    };

    if (map.getSource(OBSERVER_SOURCE)) {
      (map.getSource(OBSERVER_SOURCE) as maplibregl.GeoJSONSource).setData(data);
    } else {
      map.addSource(OBSERVER_SOURCE, { type: 'geojson', data });
      map.addLayer({
        id: `${OBSERVER_LAYER}-halo`,
        type: 'circle',
        source: OBSERVER_SOURCE,
        paint: {
          'circle-radius': ['case', ['boolean', ['get', 'selected'], false], 16, 10],
          'circle-color': ['case', ['boolean', ['get', 'selected'], false], 'rgba(170, 199, 255, 0.16)', 'rgba(255, 255, 255, 0.08)'],
          'circle-blur': 0.3,
        },
      });
      map.addLayer({
        id: OBSERVER_LAYER,
        type: 'circle',
        source: OBSERVER_SOURCE,
        paint: {
          'circle-radius': ['case', ['boolean', ['get', 'selected'], false], 8, 6.5],
          'circle-color': ['case', ['boolean', ['get', 'selected'], false], '#aac7ff', '#f4f7fb'],
          'circle-stroke-width': ['case', ['boolean', ['get', 'selected'], false], 3, 2],
          'circle-stroke-color': ['case', ['boolean', ['get', 'selected'], false], '#006dd6', '#1f1f21'],
        },
      });
      map.addLayer({
        id: `${OBSERVER_LAYER}-center`,
        type: 'circle',
        source: OBSERVER_SOURCE,
        paint: {
          'circle-radius': ['case', ['boolean', ['get', 'selected'], false], 3, 2],
          'circle-color': ['case', ['boolean', ['get', 'selected'], false], '#0e0e10', '#2563eb'],
        },
      });
    }
  }, [mapReady, props.observers, props.selectedObserverId]);

  return <div ref={containerRef} className="map-container" />;
}
