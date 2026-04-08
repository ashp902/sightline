import { Icon } from '@/components/Icon';

type Props = {
  observerCount: number;
  progressText?: string;
};

export function BottomStatusBar({ observerCount, progressText }: Props) {
  return (
    <footer className="bottom-status glass-panel">
      <div className="status-cluster">
        <span className="status-label">Observers</span>
        <span className="status-value">{observerCount}</span>
      </div>
      {progressText ? (
        <div className="status-cluster status-cluster-end">
          <Icon name="status" className="status-icon" />
          <span className="status-value">{progressText}</span>
        </div>
      ) : <div />}
    </footer>
  );
}
