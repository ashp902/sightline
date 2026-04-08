import { Button } from '@/components/Button';
import { Icon } from '@/components/Icon';

type Props = {
  demLoaded: boolean;
  tabs: Array<{ id: string; title: string; active: boolean }>;
  onSelectTab: (id: string) => void;
  onNewTab: () => void;
  onOpenExport: () => void;
};

export function TopToolbar({
  demLoaded,
  tabs,
  onSelectTab,
  onNewTab,
  onOpenExport,
}: Props) {
  return (
    <header className="top-toolbar glass-panel">
      <div className="tab-strip top-toolbar-tabs" aria-label="Analysis tabs">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            className={`workspace-tab ${tab.active ? 'workspace-tab-active' : ''}`}
            type="button"
            onClick={() => onSelectTab(tab.id)}
          >
            <Icon name="map" className="tab-icon" />
            <span>{tab.title}</span>
          </button>
        ))}
        <button className="workspace-tab workspace-tab-new" type="button" onClick={onNewTab} aria-label="New analysis tab">
          +
        </button>
      </div>

      <div className="top-toolbar-export">
        <Button className="toolbar-button toolbar-button-export" onClick={onOpenExport} disabled={!demLoaded}>
          Export
          <Icon name="export" className="button-inline-icon" />
        </Button>
      </div>
    </header>
  );
}
