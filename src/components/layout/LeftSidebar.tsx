import type { ReactNode } from 'react';

type Props = {
  title: string;
  subtitle: string;
  children: ReactNode;
};

export function LeftSidebar({ title, subtitle, children }: Props) {
  return (
    <aside className="desktop-sidebar glass-panel">
      <div className="sidebar-header">
        <div className="sidebar-badge">Workspace</div>
        <h1>{title}</h1>
        <p>{subtitle}</p>
      </div>
      <div className="sidebar-content">{children}</div>
    </aside>
  );
}
