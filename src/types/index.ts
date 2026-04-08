export type Point2D = {
  x: number;
  y: number;
};

export type BoundingBox = {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
};

export type CrsInfo = {
  code: string | null;
  proj4: string | null;
  label: string;
};

export type DemMetadata = {
  fileName: string;
  width: number;
  height: number;
  resolutionX: number;
  resolutionY: number;
  bounds: BoundingBox;
  boundsLonLat: BoundingBox;
  noDataValue: number | null;
  crs: CrsInfo;
};

export type DemDataset = {
  metadata: DemMetadata;
  elevation: Float32Array;
  mask: Uint8Array;
  visualization: {
    grayscaleDataUrl: string;
    terrainDataUrl: string;
  };
};

export type ObserverPoint = {
  id: string;
  name: string;
  lon: number;
  lat: number;
  x: number;
  y: number;
  observerHeight: number;
  targetHeight: number;
  maxDistance: number;
  visible: boolean;
  selected: boolean;
  showViewshed: boolean;
};

export type ViewshedStats = {
  visibleArea: number;
  hiddenArea: number;
  percentVisible: number;
  analyzedCellCount: number;
};

export type ViewshedResult = {
  observerId: string;
  width: number;
  height: number;
  visibleMask: Uint8Array;
  hiddenMask: Uint8Array;
  stats: ViewshedStats;
  imageDataUrl?: string;
  visibleOnlyDataUrl?: string;
};

export type ViewshedWorkerProgress = {
  type: 'progress';
  percent: number;
  phase: string;
};

export type ViewshedWorkerComplete = {
  type: 'complete';
  result: ViewshedResult;
};

export type ViewshedWorkerMessage = ViewshedWorkerProgress | ViewshedWorkerComplete;

export type ProjectFile = {
  version: 1;
  savedAt: string;
  demPath: string | null;
  observers: ObserverPoint[];
  ui: {
    rasterMode: 'terrain' | 'grayscale';
    showVisibleOnly: boolean;
    combinedMode: boolean;
  };
};
