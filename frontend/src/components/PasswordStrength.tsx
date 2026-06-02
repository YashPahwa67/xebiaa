interface PasswordStrengthProps {
  password: string;
}

function getStrength(password: string): { score: number; label: string; color: string } {
  if (!password) return { score: 0, label: '', color: 'var(--border)' };
  let score = 0;
  if (password.length >= 8) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[a-z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;

  if (score <= 2) return { score: 1, label: 'Weak', color: 'var(--danger)' };
  if (score <= 3) return { score: 2, label: 'Fair', color: 'var(--warning)' };
  if (score <= 4) return { score: 3, label: 'Good', color: 'var(--primary)' };
  return { score: 4, label: 'Strong', color: 'var(--success)' };
}

export function PasswordStrength({ password }: PasswordStrengthProps) {
  const { score, label, color } = getStrength(password);
  if (!password) return null;

  return (
    <div className="password-strength">
      <div className="strength-bars">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="strength-bar"
            style={{
              background: i <= score ? color : 'var(--border)',
              transform: i <= score ? 'scaleY(1)' : 'scaleY(0.3)',
            }}
          />
        ))}
      </div>
      <span className="strength-label" style={{ color }}>
        {label}
      </span>
    </div>
  );
}
