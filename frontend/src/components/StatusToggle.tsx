interface StatusToggleProps {
  active: boolean;
  disabled?: boolean;
  onChange: (active: boolean) => void;
}

export function StatusToggle({ active, disabled, onChange }: StatusToggleProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={active}
      disabled={disabled}
      className={`status-toggle ${active ? 'on' : 'off'}`}
      onClick={() => onChange(!active)}
      title={active ? 'Deactivate user' : 'Activate user'}
    >
      <span className="status-toggle-track">
        <span className="status-toggle-thumb" />
      </span>
      <span className="status-toggle-text">{active ? 'Active' : 'Inactive'}</span>
    </button>
  );
}
