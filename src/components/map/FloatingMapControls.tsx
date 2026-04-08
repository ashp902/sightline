import { Button } from '@/components/Button';
import { Icon } from '@/components/Icon';

type Props = {
  rasterMode: 'terrain' | 'grayscale';
  onSetRasterMode: (mode: 'terrain' | 'grayscale') => void;
};

export function FloatingMapControls({ rasterMode, onSetRasterMode }: Props) {
  return (
    <div className="floating-map-controls glass-panel">
      <div className="floating-controls-group">
        <span className="floating-controls-label"><Icon name="layers" className="floating-label-icon" />View</span>
        <Button kind={rasterMode === 'terrain' ? 'primary' : 'secondary'} onClick={() => onSetRasterMode('terrain')}>
          Terrain
        </Button>
        <Button kind={rasterMode === 'grayscale' ? 'primary' : 'secondary'} onClick={() => onSetRasterMode('grayscale')}>
          Grayscale
        </Button>
      </div>
    </div>
  );
}
