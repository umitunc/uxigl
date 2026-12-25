import React from 'react';
import { KeyRound } from 'lucide-react';
import { Input, type InputProps } from '../Input/Input';

/**
 * uxiGL Primitive — PasswordInput (with `Password` alias).
 * Wraps `<Input />` (`FormControlContract<string>`) with reveal toggle and
 * optional 4-bar semantic strength meter.
 */
export type PasswordStrengthScore = 0 | 1 | 2 | 3 | 4;

export interface PasswordInputProps
  extends Omit<InputProps, 'type' | 'revealablePassword'> {
  /** Allows toggling password visibility via the eye button. Defaults to true. */
  revealable?: boolean;
  /** Renders a 4-bar semantic strength meter below the input. Defaults to false. */
  showStrength?: boolean;
  /** Localized labels for scores 1..4: [weak, fair, good, strong]. */
  strengthLabels?: readonly [string, string, string, string];
}

const DEFAULT_STRENGTH_LABELS: readonly [string, string, string, string] = [
  'Weak',
  'Fair',
  'Good',
  'Strong',
];

const STRENGTH_COLORS: Record<Exclude<PasswordStrengthScore, 0>, string> = {
  1: 'var(--uxu-danger)',
  2: 'var(--uxu-warning)',
  3: 'var(--uxu-info)',
  4: 'var(--uxu-success)',
};

const STYLES = {
  wrapper: { display: 'flex', flexDirection: 'column', width: '100%', minWidth: 0 },
  meter: { display: 'flex', alignItems: 'center', gap: 8, marginTop: 6 },
  bars: { display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 4, flex: 1, minWidth: 0 },
  bar: { height: 4, borderRadius: 'var(--uxu-radius-full)', background: 'var(--uxu-border-subtle)', transition: 'background-color var(--uxu-transition-fast)' },
  label: { fontSize: 11, fontWeight: 600, lineHeight: 1, minWidth: 48, textAlign: 'right', color: 'var(--uxu-text-secondary)' },
} satisfies Record<string, React.CSSProperties>;

const DEFAULT_LEADING_ICON = <KeyRound size={15} aria-hidden="true" />;
const METER_LEVELS = [1, 2, 3, 4] as const;

/**
 * Pure helper evaluating password strength on a 0–4 scale.
 * Empty string scores 0; non-empty scores clamp to 1–4 across length (6+, 10+),
 * mixed case, digits, and symbols.
 */
export function evaluatePasswordStrength(value: string): PasswordStrengthScore {
  if (!value) return 0;

  let points = 0;
  if (value.length >= 6) points += 1;
  if (value.length >= 10) points += 1;
  if (/[a-z]/.test(value) && /[A-Z]/.test(value)) points += 1;
  if (/\d/.test(value)) points += 1;
  if (/[^A-Za-z0-9]/.test(value)) points += 1;

  if (points <= 1) return 1;
  if (points === 2) return 2;
  if (points === 3) return 3;
  return 4;
}

export const PasswordInput: React.FC<PasswordInputProps> = ({
  revealable = true,
  showStrength = false,
  strengthLabels = DEFAULT_STRENGTH_LABELS,
  leadingIcon = DEFAULT_LEADING_ICON,
  value,
  className,
  style,
  ...rest
}) => {
  const inputElement = (
    <Input
      {...rest}
      type="password"
      value={value}
      leadingIcon={leadingIcon}
      revealablePassword={revealable}
      className={showStrength ? undefined : className}
      style={showStrength ? undefined : style}
    />
  );

  if (!showStrength) return inputElement;

  const score = evaluatePasswordStrength(value);
  const activeColor = score === 0 ? undefined : STRENGTH_COLORS[score];
  const activeLabel = score >= 1 ? strengthLabels[score - 1] : undefined;
  const meterLabel = activeLabel ? `Password strength: ${activeLabel}` : 'Password strength';

  return (
    <div
      className={className ? `uxu-password-field ${className}` : 'uxu-password-field'}
      style={style ? { ...STYLES.wrapper, ...style } : STYLES.wrapper}
    >
      {inputElement}
      <div
        role="meter"
        aria-valuemin={0}
        aria-valuemax={4}
        aria-valuenow={score}
        aria-label={meterLabel}
        style={STYLES.meter}
      >
        <div style={STYLES.bars}>
          {METER_LEVELS.map((level) => (
            <span
              key={level}
              aria-hidden="true"
              style={score >= level && activeColor ? { ...STYLES.bar, background: activeColor } : STYLES.bar}
            />
          ))}
        </div>
        <span style={activeColor ? { ...STYLES.label, color: activeColor } : STYLES.label}>
          {activeLabel ?? ''}
        </span>
      </div>
    </div>
  );
};

export const Password = PasswordInput;
