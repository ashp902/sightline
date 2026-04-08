import type { ReactNode } from 'react';

type Props = {
  title: string;
  body: string;
  actions?: ReactNode;
};

export function EmptyState({ title, body, actions }: Props) {
  return (
    <div className="empty-state">
      <h3>{title}</h3>
      <p>{body}</p>
      {actions ? <div className="empty-actions">{actions}</div> : null}
    </div>
  );
}
