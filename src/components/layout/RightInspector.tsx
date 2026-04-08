import type { ReactNode } from 'react';

type Props = {
  title: string;
  subtitle: string;
  children: ReactNode;
};

export function RightInspector({ title, subtitle, children }: Props) {
  return (
    <aside className="desktop-inspector glass-panel">
      <div className="inspector-header">
        <div className="sidebar-badge">Inspector</div>
        <h2>{title}</h2>
        <p>{subtitle}</p>
      </div>
      <div className="inspector-content">{children}</div>
    </aside>
  );
}
