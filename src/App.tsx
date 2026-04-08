import { useEffect, useMemo, useRef, useState } from 'react';
import { Button } from '@/components/Button';
import { LoadingOverlay } from '@/components/LoadingOverlay';
import { StatsCards } from '@/components/analysis/StatsCards';
import { BottomStatusBar } from '@/components/layout/BottomStatusBar';
import { AppShell } from '@/components/layout/AppShell';
import { LeftSidebar } from '@/components/layout/LeftSidebar';
import { RightInspector } from '@/components/layout/RightInspector';
import { TopToolbar } from '@/components/layout/TopToolbar';
import { LayerList } from '@/components/layers/LayerList';
import { FloatingMapControls } from '@/components/map/FloatingMapControls';
import { Legend } from '@/components/map/Legend';
import { MapWorkspace } from '@/components/map/MapWorkspace';
import { ExportModal } from '@/components/modals/ExportModal';
import { EmptyState } from '@/components/states/EmptyState';
import { MapView } from '@/map/MapView';
import { useAppStore } from '@/state/store';
import type { DemDataset, ObserverPoint, ViewshedResult } from '@/types';

type WorkspaceSnapshot = {
  id: string;
  title: string;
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
};

function workspaceId() {
  return `workspace-${Math.random().toString(36).slice(2, 10)}`;
}

function createBlankWorkspace(index: number): WorkspaceSnapshot {
  return {
    id: workspaceId(),
    title: `Untitled ${index}`,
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
  };
}

const initialWorkspace = createBlankWorkspace(1);

function snapshotFromStore(state: ReturnType<typeof useAppStore.getState>, existing: WorkspaceSnapshot): WorkspaceSnapshot {
  return {
    ...existing,
    title: state.dem?.metadata.fileName ?? existing.title,
    dem: state.dem,
    demPath: state.demPath,
    observers: state.observers,
    selectedObserverId: state.selectedObserverId,
    viewsheds: state.viewsheds,
    rasterMode: state.rasterMode,
    showVisibleOnly: state.showVisibleOnly,
    combinedMode: state.combinedMode,
    loadingDem: state.loadingDem,
    computingViewshed: state.computingViewshed,
    viewshedProgress: state.viewshedProgress,
    viewshedPhase: state.viewshedPhase,
    error: state.error,
    coordinateReadout: state.coordinateReadout,
  };
}

function hydrateStore(snapshot: WorkspaceSnapshot) {
  useAppStore.setState({
    dem: snapshot.dem,
    demPath: snapshot.demPath,
    observers: snapshot.observers,
    selectedObserverId: snapshot.selectedObserverId,
    viewsheds: snapshot.viewsheds,
    rasterMode: snapshot.rasterMode,
    showVisibleOnly: snapshot.showVisibleOnly,
    combinedMode: snapshot.combinedMode,
    loadingDem: snapshot.loadingDem,
    computingViewshed: snapshot.computingViewshed,
    viewshedProgress: snapshot.viewshedProgress,
    viewshedPhase: snapshot.viewshedPhase,
    error: snapshot.error,
    coordinateReadout: snapshot.coordinateReadout,
  });
}

export function App() {
  const appRef = useRef<HTMLDivElement | null>(null);
  const state = useAppStore();
  const [exportModalOpen, setExportModalOpen] = useState(false);
  const [tabs, setTabs] = useState<WorkspaceSnapshot[]>(() => [initialWorkspace]);
  const [activeTabId, setActiveTabId] = useState<string>(initialWorkspace.id);
  const tabsRef = useRef(tabs);

  useEffect(() => {
    void state.initialize();
  }, []);

  useEffect(() => {
    tabsRef.current = tabs;
  }, [tabs]);

  useEffect(() => {
    const current = tabsRef.current.find((tab) => tab.id === activeTabId);
    if (current) {
      hydrateStore(current);
    }
  }, [activeTabId]);

  useEffect(() => {
    setTabs((previous) => {
      const current = previous.find((tab) => tab.id === activeTabId);
      if (!current) {
        return previous;
      }
      return previous.map((tab) => (
        tab.id === activeTabId ? snapshotFromStore(useAppStore.getState(), current) : tab
      ));
    });
  }, [
    activeTabId,
    state.dem,
    state.demPath,
    state.observers,
    state.selectedObserverId,
    state.viewsheds,
    state.rasterMode,
    state.showVisibleOnly,
    state.combinedMode,
    state.loadingDem,
    state.computingViewshed,
    state.viewshedProgress,
    state.viewshedPhase,
    state.error,
    state.coordinateReadout,
  ]);

  const selectedObserver = useMemo(
    () => state.observers.find((observer) => observer.id === state.selectedObserverId) ?? null,
    [state.observers, state.selectedObserverId],
  );

  const hasViewshed = Boolean(
    state.selectedObserverId && state.viewsheds[state.selectedObserverId],
  );

  const hasDem = Boolean(state.dem);

  const screenshotDataUrl = () => {
    const canvas = appRef.current?.querySelector<HTMLCanvasElement>('.maplibregl-canvas');
    return canvas?.toDataURL('image/png') ?? '';
  };

  const progressText = state.loadingDem
    ? '0%'
    : state.computingViewshed
      ? `${Math.round(state.viewshedProgress)}%`
      : undefined;

  const tabItems = tabs.map((tab) => ({
    id: tab.id,
    title: tab.dem?.metadata.fileName ?? tab.title,
    active: tab.id === activeTabId,
  }));

  const createNewTab = () => {
    const currentState = useAppStore.getState();
    setTabs((previous) => {
      const next = previous.map((tab) => (
        tab.id === activeTabId ? snapshotFromStore(currentState, tab) : tab
      ));
      const blank = createBlankWorkspace(previous.length + 1);
      setActiveTabId(blank.id);
      return [...next, blank];
    });
  };

  const switchTab = (id: string) => {
    if (id === activeTabId) {
      return;
    }
    const currentState = useAppStore.getState();
    setTabs((previous) => previous.map((tab) => (
      tab.id === activeTabId ? snapshotFromStore(currentState, tab) : tab
    )));
    const next = tabsRef.current.find((tab) => tab.id === id);
    if (next) {
      setActiveTabId(id);
      hydrateStore(next);
    }
  };

  const computeObserver = (id: string) => {
    state.selectObserver(id);
    window.setTimeout(() => {
      void useAppStore.getState().computeViewshedForSelected();
    }, 0);
  };

  return (
    <div ref={appRef}>
      <AppShell
        errorBanner={state.error ? (
          <div className="studio-error-banner glass-panel">
            <span>{state.error}</span>
            <Button kind="ghost" onClick={state.clearError}>Dismiss</Button>
          </div>
        ) : undefined}
        leftSidebar={(
          <LeftSidebar
            title="Layers"
            subtitle={state.dem?.metadata.fileName ?? 'No DEM loaded'}
          >
            <LayerList
              dem={state.dem}
              observers={state.observers}
              viewsheds={state.viewsheds}
              selectedObserverId={state.selectedObserverId}
              onSelectObserver={state.selectObserver}
              onComputeObserver={computeObserver}
              onUpdateObserver={state.updateObserver}
              onToggleViewshed={state.toggleViewshedVisibility}
              onDeleteObserver={state.deleteObserver}
              showVisibleOnly={state.showVisibleOnly}
              combinedMode={state.combinedMode}
              onSetCombinedMode={state.setCombinedMode}
              onSetShowVisibleOnly={state.setShowVisibleOnly}
            />
          </LeftSidebar>
        )}
        rightInspector={(
          <RightInspector
            title={selectedObserver?.name ?? 'No selection'}
            subtitle={selectedObserver ? 'Selected observer point' : 'Load data and pick an observer'}
          >
            {hasDem ? (
              <StatsCards
                observers={state.observers}
                selectedObserverId={state.selectedObserverId}
                viewsheds={state.viewsheds}
              />
            ) : null}
            <section className="inspector-section">
              {!selectedObserver ? <p className="muted">Select an observer on the left or click the map to create one.</p> : null}
            </section>
          </RightInspector>
        )}
        centerTop={(
          <TopToolbar
            demLoaded={hasDem}
            tabs={tabItems}
            onSelectTab={switchTab}
            onNewTab={createNewTab}
            onOpenExport={() => setExportModalOpen(true)}
          />
        )}
        centerBottom={hasDem ? (
          <BottomStatusBar
            observerCount={state.observers.length}
            progressText={progressText}
          />
        ) : undefined}
      >
        {state.dem ? (
          <MapWorkspace
            controls={(
              <FloatingMapControls
                rasterMode={state.rasterMode}
                onSetRasterMode={state.setRasterMode}
              />
            )}
            legend={<Legend visible={hasViewshed || state.combinedMode} />}
          >
            {/* Keep the live map component mounted here; only the shell around it is changing. */}
            <MapView
              dem={state.dem}
              observers={state.observers}
              viewsheds={state.viewsheds}
              selectedObserverId={state.selectedObserverId}
              rasterMode={state.rasterMode}
              showVisibleOnly={state.showVisibleOnly}
              combinedMode={state.combinedMode}
              onMapClick={(lon, lat) => state.addObserver(lon, lat)}
              onCoordinateHover={state.setCoordinateReadout}
            />
          </MapWorkspace>
        ) : (
          <EmptyState onImportDem={() => void state.importDemFromDialog()} />
        )}
      </AppShell>

      <ExportModal
        open={exportModalOpen}
        demName={state.dem?.metadata.fileName ?? null}
        hasViewshed={hasViewshed}
        onClose={() => setExportModalOpen(false)}
        onExportScreenshot={() => {
          const dataUrl = screenshotDataUrl();
          if (dataUrl) {
            void state.exportCurrentScreenshot(dataUrl);
          }
          setExportModalOpen(false);
        }}
        onExportMask={() => {
          void state.exportCurrentViewshed();
          setExportModalOpen(false);
        }}
        onExportOverlay={() => {
          void state.exportCurrentViewshedPng();
          setExportModalOpen(false);
        }}
      />

      <LoadingOverlay visible={state.loadingDem} message="Loading elevation raster..." />
      <LoadingOverlay
        visible={state.computingViewshed}
        message="Computing viewshed..."
        progress={state.viewshedProgress}
        detail={state.viewshedPhase}
      />
    </div>
  );
}
