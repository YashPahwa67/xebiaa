import { InputHTMLAttributes, useState } from 'react';

interface InteractiveInputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  icon?: string;
}

export function InteractiveInput({ label, icon, className = '', ...props }: InteractiveInputProps) {
  const [focused, setFocused] = useState(false);
  const hasValue = Boolean(props.value);

  return (
    <div className={`interactive-input ${focused ? 'focused' : ''} ${hasValue ? 'filled' : ''} ${className}`}>
      {icon && <span className="input-icon">{icon}</span>}
      <input
        {...props}
        placeholder=" "
        onFocus={(e) => {
          setFocused(true);
          props.onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          props.onBlur?.(e);
        }}
      />
      <label htmlFor={props.id}>{label}</label>
      <span className="input-focus-ring" />
    </div>
  );
}
