import { useEffect, useRef, useState } from 'react';
import { User, UserStatus } from '../types';

interface ActionMenuProps {
  user: User;
  onView: () => void;
  onEdit: () => void;
  onStatus: (status: UserStatus) => void;
  onDelete: () => void;
}

export function ActionMenu({ user, onView, onEdit, onStatus, onDelete }: ActionMenuProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    if (open) document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, [open]);

  return (
    <div className="action-menu" ref={ref}>
      <button
        type="button"
        className="action-menu-trigger"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="true"
      >
        ⋮
      </button>
      {open && (
        <div className="action-menu-dropdown menu-enter">
          <button type="button" onClick={() => { onView(); setOpen(false); }}>
            👁 View details
          </button>
          <button type="button" onClick={() => { onEdit(); setOpen(false); }}>
            ✏️ Edit user
          </button>
          <button
            type="button"
            onClick={() => {
              onStatus(user.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE');
              setOpen(false);
            }}
          >
            {user.status === 'ACTIVE' ? '⏸ Deactivate' : '▶ Activate'}
          </button>
          <button type="button" className="danger" onClick={() => { onDelete(); setOpen(false); }}>
            🗑 Delete
          </button>
        </div>
      )}
    </div>
  );
}
