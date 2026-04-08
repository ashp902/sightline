# Sightline Studio

Sightline Studio is a local-first desktop application for terrain visibility analysis. It loads a DEM GeoTIFF, lets you place one or more observers on a map, and computes a raster viewshed showing visible versus hidden terrain.

## MVP Features

- Electron desktop application with a React + TypeScript UI
- Local GeoTIFF DEM import using `geotiff`
- DEM metadata display: bounds, resolution, CRS, raster size, NoData
- MapLibre map canvas with terrain and grayscale raster modes
- Observer point placement and editing
- Worker-backed raster viewshed computation
- Visible/hidden overlay rendering
- Combined coverage mode for multiple observers
- Summary metrics for visible area, hidden area, percent visible, observer count
- Project save/load as JSON
- Export current screenshot
- Export viewshed as a mask JSON or overlay PNG
- Dev-only sample DEM generator for testing without bundled data

## Stack

- Electron
- React + TypeScript
- Vite
- MapLibre GL JS
- `geotiff`
- `proj4`
- `zustand`

## Project Structure

```text
electron/         Electron main/preload processes
src/components/   Sidebar, header, forms, metrics UI
src/map/          MapLibre integration and overlay wiring
src/geospatial/   DEM loading, CRS handling, raster helpers, export helpers
src/workers/      Viewshed computation worker
src/state/        Zustand application store
src/types/        Shared TypeScript types
```

## Development Setup

1. Install dependencies:

```bash
npm install
```

2. Start the desktop app in development mode:

```bash
npm run dev
```

3. Build production assets:

```bash
npm run build
```

## Packaged Desktop Build

To create a standalone macOS app bundle for testers:

```bash
npm run package:mac
```

Output:

- packaged app artifacts are written to `release/`
- the main tester-ready file will be a macOS zip archive such as `release/Sightline Studio-0.1.0-arm64-mac.zip`

Notes:

- this produces an unsigned macOS build
- on a tester machine, macOS may require `Right Click -> Open` the first time
- the tester does not need the source code or `node_modules`
- the packaged app still runs fully locally with no cloud dependency

## Usage

1. Launch the app.
2. Click `Import DEM` to load a GeoTIFF DEM.
3. Click anywhere on the map to add an observer point.
4. Edit observer properties from the observer card in the left sidebar.
5. Click `Compute Viewshed` to generate visible and hidden terrain.
6. Toggle raster mode, visible-only mode, or combined coverage mode from the UI.
7. Save the project as JSON or export the current screenshot and viewshed results.

## Supported Input

- GeoTIFF DEM files (`.tif`, `.tiff`)

## Current Limitations

- The first-pass viewshed algorithm is raster-based and optimized for medium DEM sizes, not very large rasters.
- Raster display assumes a north-up image and uses corner reprojection only; this is acceptable for MVP use but not a full reprojection engine.
- Project save/load stores the DEM file path, not the DEM bytes, so the source raster must still exist when reopening a project.
- Export currently provides a raster mask JSON and overlay PNG instead of polygonized visible-area GeoJSON.
- Observer movement is currently handled by editing coordinates, not direct drag interaction.

## Next Improvements

- Add direct drag-to-move observer editing on the map
- Add windowed DEM reads for larger rasters
- Improve CRS support and on-the-fly raster reprojection
- Add polygon export and richer vector analysis outputs
- Improve viewshed performance with radial sweep or horizon-based optimizations

## Architecture Note

See [docs/ARCHITECTURE.md](/Users/ashp/Code/sightline/docs/ARCHITECTURE.md) for implementation details on DEM loading, coordinate transforms, and the current viewshed algorithm.
