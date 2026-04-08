import { Button } from '@/components/Button';
import { Icon } from '@/components/Icon';

type Props = {
  onImportDem: () => void;
};

export function EmptyState({ onImportDem }: Props) {
  return (
    <div className="empty-workspace">
      <div className="empty-grid" />
      <Button className="empty-import-button glass-panel" kind="secondary" onClick={onImportDem}>
        <Icon name="import" className="button-inline-icon" />
        Import DEM
      </Button>
    </div>
  );
}
