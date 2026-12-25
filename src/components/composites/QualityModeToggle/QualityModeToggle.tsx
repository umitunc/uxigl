import React from 'react';
import { Gauge, Sparkles } from 'lucide-react';
import { useOptionalTheme } from '../../../providers/ThemeProvider';

export interface QualityModeToggleProps {
  locale?: 'tr' | 'en';
  compact?: boolean;
  className?: string;
  style?: React.CSSProperties;
  'data-testid'?: string;
}

export const QualityModeToggle: React.FC<QualityModeToggleProps> = ({
  locale = 'tr',
  compact = false,
  className = '',
  style,
  'data-testid': dataTestId,
}) => {
  const theme = useOptionalTheme();
  const isTR = locale === 'tr';
  const isQuality = Boolean(
    theme?.preferences.webglEnabled && !theme?.preferences.reducedMotion
  );

  const label = isQuality
    ? isTR
      ? 'Kalite'
      : 'Quality'
    : isTR
      ? 'Performans'
      : 'Performance';

  const ariaLabel = isQuality
    ? isTR
      ? 'Liquid Glass açık — Performans moduna geç'
      : 'Liquid Glass on — Switch to Performance'
    : isTR
      ? 'Performans modu — Liquid Glass aç'
      : 'Performance mode — Enable Liquid Glass';

  const handleClick = () => {
    if (!theme) return;
    if (isQuality) {
      theme.setWebglEnabled(false);
      return;
    }
    if (theme.preferences.reducedMotion) {
      theme.setReducedMotion(false);
    }
    theme.setWebglEnabled(true);
  };

  const mergedClassName = ['uxu-quality-mode-toggle', className]
    .filter(Boolean)
    .join(' ');

  return (
    <button
      type="button"
      className={mergedClassName}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 6,
        ...style,
      }}
      onClick={handleClick}
      aria-label={ariaLabel}
      title={ariaLabel}
      aria-pressed={isQuality}
      data-quality-mode={isQuality ? 'quality' : 'performance'}
      data-testid={dataTestId}
    >
      {isQuality ? (
        <Sparkles size={14} aria-hidden="true" />
      ) : (
        <Gauge size={14} aria-hidden="true" />
      )}
      <span className={compact ? 'uxu-hide-mobile' : undefined}>{label}</span>
    </button>
  );
};
