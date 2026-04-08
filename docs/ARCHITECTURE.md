# Sightline Studio Architecture Note

## DEM Loading

DEM import is handled in [src/geospatial/demLoader.ts](/Users/ashp/Code/sightline/src/geospatial/demLoader.ts).

- The renderer asks the Electron preload bridge to read the selected file from disk.
- `geotiff` parses the raster in-process and reads the first image as the MVP DEM source.
- Metadata extracted for the UI includes raster size, bounds, resolution, NoData, and GeoTIFF CRS keys.
- The DEM is normalized into:
  - `Float32Array elevation`
  - `Uint8Array mask` for valid cells
  - two pre-rendered PNG data URLs for grayscale and terrain display

The sample loader in the same module produces a synthetic hill DEM so the app can be exercised without bundled terrain data.

## Coordinate Handling

Coordinate helpers live in [src/geospatial/crs.ts](/Users/ashp/Code/sightline/src/geospatial/crs.ts) and [src/geospatial/raster.ts](/Users/ashp/Code/sightline/src/geospatial/raster.ts).

- GeoTIFF GeoKeys are inspected to infer an EPSG code when possible.
- `proj4` is used for simple projection conversion between the DEM CRS and WGS84 longitude/latitude.
- Map display uses lon/lat bounds because MapLibre renders in geographic coordinates.
- Observer points are stored in lon/lat for UI editing and map interaction, then projected into raster pixel coordinates for analysis.
- Raster pixel conversion assumes:
  - north-up raster orientation
  - axis-aligned bounds
  - corner-only extent reprojection for display

That keeps the MVP practical, but it is not a full raster reprojection pipeline.

## Viewshed Computation

Viewshed analysis runs in [src/workers/viewshed.worker.ts](/Users/ashp/Code/sightline/src/workers/viewshed.worker.ts) so the React UI stays responsive.

Algorithm outline:

1. Project the selected observer from lon/lat into raster pixel coordinates.
2. Iterate all DEM cells within the observer's maximum analysis distance.
3. For each target cell, trace a ray from observer to target.
4. Step through intermediate raster cells along that ray.
5. Compare intermediate terrain elevation against the expected line-of-sight elevation between:
   - observer ground elevation + observer height
   - target ground elevation + target height
6. If any intermediate terrain exceeds the expected line of sight, mark the target hidden; otherwise mark it visible.

This is a practical line-of-sight implementation with simple cell stepping. It is correct enough for an MVP and medium rasters, but it is not yet optimized for very large analyses.

## UI and State

- [src/state/store.ts](/Users/ashp/Code/sightline/src/state/store.ts) holds app state with Zustand.
- [src/map/MapView.tsx](/Users/ashp/Code/sightline/src/map/MapView.tsx) owns MapLibre setup, DEM imagery, observer markers, and viewshed overlays.
- [src/components/](/Users/ashp/Code/sightline/src/components) contains the left sidebar, observer forms, header controls, and results panel.

The current UI layout is:

- Left sidebar: DEM metadata, observer editor, observer list
- Center: map canvas and raster/view controls
- Right panel: metrics and export/overlay controls

## Export and Persistence

- Screenshot export writes the current map canvas to PNG.
- Viewshed export writes:
  - a JSON raster mask for visible/hidden cells
  - a PNG overlay image
- Project save/load stores UI settings, observer definitions, and the original DEM path as JSON.

## Current Limitations

- Single loaded DEM at a time
- First-band GeoTIFF only
- No drag interaction for observer repositioning yet
- No true polygonization export yet
- Approximate area calculation in geographic DEMs
- Limited CRS coverage beyond common EPSG-based GeoTIFF metadata

## Recommended Next Steps

1. Add tiled/windowed DEM reads and partial-resolution previews for larger datasets.
2. Replace brute-force ray stepping with a more efficient sweep or horizon algorithm.
3. Add direct observer drag handles and richer selection tools.
4. Add polygonized export and optional contour/context layers.
5. Improve raster reprojection accuracy for non-WGS84 DEM display.
