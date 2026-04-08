import { create } from 'zustand';
import { createSampleDem, loadDemFromFile } from '@/geospatial/demLoader';
import { exportScreenshot, exportViewshedMask, exportViewshedMaskAsPng } from '@/geospatial/export';
import { buildViewshedOverlay } from '@/geospatial/rendering';
import { getAppVersion, openDemFile, openJsonFile, readDemFileFromPath, saveTextFile } from '@/platform/desktop';
import { projectObserverToRaster } from '@/geospatial/raster';
import type { DemDataset, ObserverPoint, ProjectFile, ViewshedResult, ViewshedWorkerMessage } from '@/types';

function uid(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 10)}`;
}

const viewshedWorker = new Worker(new URL('../workers/viewshed.worker.ts', import.meta.url), { type: 'module' });

type StoreSetter = (partial:
  | Partial<AppState>
  | AppState
  | ((state: AppState) => Partial<AppState> | AppState),
) => void;

function scheduleOverlayBuild(observerId: string, result: ViewshedResult, setState: StoreSetter) {
  window.setTimeout(() => {
    const overlays = buildViewshedOverlay(result.visibleMask, result.hiddenMask, result.width, result.height);
    setState((state) => {
      const existing = state.viewsheds[observerId];
      if (!existing) {
        return state;
      }
      return {
        viewsheds: {
          ...state.viewsheds,
          [observerId]: {
            ...existing,
            ...overlays,
          },
        },
      };
    });
  }, 0);
}

type AppState = {
  appVersion: string;
  dem: DemDataset | null;
  demPath: string | null;
  observers: ObserverPoint[];
  selectedObserverId: string | null;
  viewsheds: Record<string, ViewshedResult>;
  rasterMode: 'terrain' | 'grayscale';
  showVisibleOnly: boolean;
  combinedMode: boolean;
  loadingDem: boolean;
  computingViewshed: boolean;
  viewshedProgress: number;
  viewshedPhase: string;
  error: string | null;
  coordinateReadout: { lon: number; lat: number } | null;
  setCoordinateReadout: (value: { lon: number; lat: number } | null) => void;
  initialize: () => Promise<void>;
  loadDem: (filePath: string) => Promise<void>;
  loadSampleDem: () => Promise<void>;
  importDemFromDialog: () => Promise<void>;
  addObserver: (lon: number, lat: number) => void;
  updateObserver: (id: string, updates: Partial<ObserverPoint>) => void;
  duplicateObserver: (id: string) => void;
  deleteObserver: (id: string) => void;
  selectObserver: (id: string | null) => void;
  setRasterMode: (mode: 'terrain' | 'grayscale') => void;
  setShowVisibleOnly: (value: boolean) => void;
  setCombinedMode: (value: boolean) => void;
  computeViewshedForSelected: () => Promise<void>;
  toggleViewshedVisibility: (id: string) => void;
  exportCurrentViewshed: () => Promise<void>;
  exportCurrentViewshedPng: () => Promise<void>;
  exportCurrentScreenshot: (dataUrl: string) => Promise<void>;
  saveProject: () => Promise<void>;
  loadProject: () => Promise<void>;
  clearError: () => void;
};

export const useAppStore = create<AppState>((set, get) => ({
  appVersion: '0.0.0',
  dem: null,
  demPath: null,
  observers: [],
  selectedObserverId: null,
  viewsheds: {},
  rasterMode: 'terrain',
  showVisibleOnly: false,
  combinedMode: false,
  loadingDem: false,
  computingViewshed: false,
  viewshedProgress: 0,
  viewshedPhase: '',
  error: null,
  coordinateReadout: null,
  setCoordinateReadout: (coordinateReadout) => set({ coordinateReadout }),
  initialize: async () => {
    const appVersion = await getAppVersion();
    set({ appVersion });
  },
  loadDem: async (filePath) => {
    set({ loadingDem: true, error: null });
    try {
      const demFile = await readDemFileFromPath(filePath);
      if (!demFile) {
        set({ error: 'The saved DEM path is not available in this runtime. Re-import the GeoTIFF manually.' });
        return;
      }
      const dem = await loadDemFromFile(demFile);
      const selectedObserverId = get().selectedObserverId;
      const observers = get().observers.map((observer) => ({
        ...projectObserverToRaster(observer, dem.metadata),
        selected: observer.id === selectedObserverId,
      }));
      set({
        dem,
        demPath: demFile.path,
        observers,
        viewsheds: {},
        selectedObserverId: selectedObserverId ?? observers[0]?.id ?? null,
      });
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Unable to load DEM file.' });
    } finally {
      set({ loadingDem: false });
    }
  },
  loadSampleDem: async () => {
    set({ loadingDem: true, error: null });
    try {
      const dem = createSampleDem();
      set({ dem, demPath: null, viewsheds: {}, observers: [], selectedObserverId: null });
    } finally {
      set({ loadingDem: false });
    }
  },
  importDemFromDialog: async () => {
    try {
      const demFile = await openDemFile();
      if (demFile) {
        set({ loadingDem: true, error: null });
        try {
          const dem = await loadDemFromFile(demFile);
          const selectedObserverId = get().selectedObserverId;
          const observers = get().observers.map((observer) => ({
            ...projectObserverToRaster(observer, dem.metadata),
            selected: observer.id === selectedObserverId,
          }));
          set({
            dem,
            demPath: demFile.path,
            observers,
            viewsheds: {},
            selectedObserverId: selectedObserverId ?? observers[0]?.id ?? null,
          });
        } finally {
          set({ loadingDem: false });
        }
      }
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Unable to open the file picker.' });
    }
  },
  addObserver: (lon, lat) => {
    const dem = get().dem;
    if (!dem) {
      return;
    }
    const observer = projectObserverToRaster(
      {
        id: uid('obs'),
        name: `Observer ${get().observers.length + 1}`,
        lon,
        lat,
        x: 0,
        y: 0,
        observerHeight: 1.7,
        targetHeight: 0,
        maxDistance: 5000,
        visible: true,
        selected: true,
        showViewshed: true,
      },
      dem.metadata,
    );

    set((state) => ({
      observers: state.observers.map((item) => ({ ...item, selected: false })).concat(observer),
      selectedObserverId: observer.id,
    }));
  },
  updateObserver: (id, updates) => {
    const dem = get().dem;
    set((state) => ({
      observers: state.observers.map((observer) => {
        if (observer.id !== id) {
          return observer;
        }
        const updated = { ...observer, ...updates };
        return dem ? projectObserverToRaster(updated, dem.metadata) : updated;
      }),
      viewsheds: updates.lon !== undefined || updates.lat !== undefined || updates.maxDistance !== undefined || updates.observerHeight !== undefined || updates.targetHeight !== undefined
        ? Object.fromEntries(Object.entries(state.viewsheds).filter(([key]) => key !== id))
        : state.viewsheds,
    }));
  },
  duplicateObserver: (id) => {
    const source = get().observers.find((observer) => observer.id === id);
    const dem = get().dem;
    if (!source) {
      return;
    }
    const shifted = { ...source, id: uid('obs'), name: `${source.name} Copy`, lon: source.lon + 0.0008, selected: false };
    const copy = dem ? projectObserverToRaster(shifted, dem.metadata) : shifted;
    set((state) => ({ observers: state.observers.concat(copy) }));
  },
  deleteObserver: (id) => {
    set((state) => {
      const observers = state.observers.filter((observer) => observer.id !== id);
      const { [id]: _removed, ...viewsheds } = state.viewsheds;
      return {
        observers,
        viewsheds,
        selectedObserverId: state.selectedObserverId === id ? observers[0]?.id ?? null : state.selectedObserverId,
      };
    });
  },
  selectObserver: (id) => {
    set((state) => ({
      selectedObserverId: id,
      observers: state.observers.map((observer) => ({ ...observer, selected: observer.id === id })),
    }));
  },
  setRasterMode: (rasterMode) => set({ rasterMode }),
  setShowVisibleOnly: (showVisibleOnly) => set({ showVisibleOnly }),
  setCombinedMode: (combinedMode) => set({ combinedMode }),
  computeViewshedForSelected: async () => {
    const { dem, selectedObserverId, observers } = get();
    if (!dem || !selectedObserverId) {
      return;
    }
    const observer = observers.find((item) => item.id === selectedObserverId);
    if (!observer) {
      return;
    }

    set({ computingViewshed: true, viewshedProgress: 0, viewshedPhase: 'Starting analysis', error: null });
    try {
      const result = await new Promise<ViewshedResult>((resolve) => {
        viewshedWorker.onmessage = (event: MessageEvent<ViewshedWorkerMessage>) => {
          if (event.data.type === 'progress') {
            set({ viewshedProgress: event.data.percent, viewshedPhase: event.data.phase });
            return;
          }
          resolve(event.data.result);
        };
        viewshedWorker.postMessage({
          dem: { metadata: dem.metadata, elevation: dem.elevation, mask: dem.mask },
          observer,
        });
      });

      set((state) => ({
        viewsheds: { ...state.viewsheds, [result.observerId]: result },
        observers: state.observers.map((item) => (item.id === result.observerId ? { ...item, showViewshed: true } : item)),
      }));
      scheduleOverlayBuild(result.observerId, result, set);
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Viewshed computation failed.' });
    } finally {
      set({ computingViewshed: false, viewshedProgress: 0, viewshedPhase: '' });
    }
  },
  toggleViewshedVisibility: (id) => {
    set((state) => ({
      observers: state.observers.map((observer) => (observer.id === id ? { ...observer, showViewshed: !observer.showViewshed } : observer)),
    }));
  },
  exportCurrentViewshed: async () => {
    const { dem, selectedObserverId, viewsheds } = get();
    if (!dem || !selectedObserverId || !viewsheds[selectedObserverId]) {
      return;
    }
    await exportViewshedMask(dem, viewsheds[selectedObserverId]);
  },
  exportCurrentViewshedPng: async () => {
    const { selectedObserverId, viewsheds } = get();
    if (!selectedObserverId || !viewsheds[selectedObserverId]) {
      return;
    }
    await exportViewshedMaskAsPng(viewsheds[selectedObserverId]);
  },
  exportCurrentScreenshot: async (dataUrl) => {
    await exportScreenshot(dataUrl);
  },
  saveProject: async () => {
    const state = get();
    const payload: ProjectFile = {
      version: 1,
      savedAt: new Date().toISOString(),
      demPath: state.demPath,
      observers: state.observers,
      ui: {
        rasterMode: state.rasterMode,
        showVisibleOnly: state.showVisibleOnly,
        combinedMode: state.combinedMode,
      },
    };
    await saveTextFile({
      title: 'Save Project',
      defaultPath: 'sightline-project.json',
      filters: [{ name: 'JSON', extensions: ['json'] }],
    }, JSON.stringify(payload, null, 2));
  },
  loadProject: async () => {
    const projectFile = await openJsonFile();
    if (!projectFile) {
      return;
    }

    try {
      const project = JSON.parse(projectFile.text) as ProjectFile;
      if (project.demPath) {
        await get().loadDem(project.demPath);
      }
      set((state) => ({
        observers: project.observers.map((observer, index) => {
          const projected = state.dem ? projectObserverToRaster(observer, state.dem.metadata) : observer;
          return { ...projected, selected: index === 0 };
        }),
        selectedObserverId: project.observers[0]?.id ?? null,
        rasterMode: project.ui.rasterMode,
        showVisibleOnly: project.ui.showVisibleOnly,
        combinedMode: project.ui.combinedMode,
        viewsheds: {},
      }));
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Unable to load project file.' });
    }
  },
  clearError: () => set({ error: null }),
}));
