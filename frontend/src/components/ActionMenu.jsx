import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

const MENU_WIDTH = 180;
const MENU_GAP = 4;

export function ActionMenu({
  user,
  open,
  onOpenChange,
  onView,
  onEdit,
  onStatus,
  onDelete,
}) {
  const triggerRef = useRef(null);
  const [position, setPosition] = useState({ top: 0, left: 0 });

  useLayoutEffect(() => {
    if (!open || !triggerRef.current) return;

    const updatePosition = () => {
      const rect = triggerRef.current.getBoundingClientRect();
      const left = Math.min(
        Math.max(8, rect.right - MENU_WIDTH),
        window.innerWidth - MENU_WIDTH - 8
      );
      setPosition({ top: rect.bottom + MENU_GAP, left });
    };

    updatePosition();
    window.addEventListener('resize', updatePosition);
    return () => window.removeEventListener('resize', updatePosition);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const closeOnEscape = (e) => {
      if (e.key === 'Escape') onOpenChange(false);
    };
    const closeOnScroll = () => onOpenChange(false);
    window.addEventListener('keydown', closeOnEscape);
    window.addEventListener('scroll', closeOnScroll, true);
    return () => {
      window.removeEventListener('keydown', closeOnEscape);
      window.removeEventListener('scroll', closeOnScroll, true);
    };
  }, [open, onOpenChange]);

  const runAction = (action) => {
    onOpenChange(false);
    action();
  };

  const menu = open
    ? createPortal(
        <>
          <div
            className="action-menu-backdrop"
            onClick={() => onOpenChange(false)}
            onMouseDown={(e) => e.preventDefault()}
            aria-hidden="true"
          />
          <div
            className="action-menu-dropdown action-menu-dropdown--fixed menu-enter"
            style={{ top: position.top, left: position.left }}
            role="menu"
            onMouseDown={(e) => e.stopPropagation()}
            onClick={(e) => e.stopPropagation()}
          >
            <button type="button" role="menuitem" onClick={() => runAction(onView)}>
              👁 View details
            </button>
            <button type="button" role="menuitem" onClick={() => runAction(onEdit)}>
              ✏️ Edit user
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() =>
                runAction(() => onStatus(user.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE'))
              }
            >
              {user.status === 'ACTIVE' ? '⏸ Deactivate' : '▶ Activate'}
            </button>
            <button type="button" role="menuitem" className="danger" onClick={() => runAction(onDelete)}>
              🗑 Delete
            </button>
          </div>
        </>,
        document.body
      )
    : null;

  return (
    <>
      <div className={`action-menu${open ? ' action-menu--open' : ''}`}>
        <button
          ref={triggerRef}
          type="button"
          className="action-menu-trigger"
          aria-expanded={open}
          aria-haspopup="menu"
          onClick={(e) => {
            e.stopPropagation();
            onOpenChange(!open);
          }}
        >
          ⋮
        </button>
      </div>
      {menu}
    </>
  );
}
