import React, { useEffect, useMemo, useState } from 'react';
import { ArrowUpRight, Moon, Sun } from 'lucide-react';
import type { ResolvedThemeMode } from '../../../core/contracts/ThemeContract';
import { resolveEffectiveModeTokens } from '../../../core/services/ThemeEngineService';
import { DEFAULT_THEME_PREFERENCES } from '../../../core/tokens/designTokens';
import { useOptionalTheme } from '../../../providers/ThemeProvider';

export interface AppleDocPreviewStageProps {
  isTR: boolean;
  playgroundId?: string;
  wide?: boolean;
  onOpenPlayground?: (playgroundId: string) => void;
  children: React.ReactNode;
}

export const AppleDocPreviewStage: React.FC<AppleDocPreviewStageProps> = ({
  isTR,
  playgroundId,
  wide = false,
  onOpenPlayground,
  children,
}) => {
  const theme = useOptionalTheme();
  const prefs = theme?.preferences ?? DEFAULT_THEME_PREFERENCES;
  const globalMode: ResolvedThemeMode = theme?.resolvedMode ?? 'dark';
  const [previewMode, setPreviewMode] = useState<ResolvedThemeMode>(globalMode);

  useEffect(() => {
    setPreviewMode(globalMode);
  }, [globalMode]);

  const stageStyle = useMemo<React.CSSProperties>(() => {
    const tokens = resolveEffectiveModeTokens(prefs, previewMode);
    const isDark = previewMode === 'dark';
    return {
      colorScheme: previewMode,
      '--uxu-primary': tokens.primary,
      '--uxu-primary-hover': tokens.primaryHover,
      '--uxu-primary-container': tokens.primaryContainer,
      '--uxu-on-primary-container': tokens.onPrimaryContainer,
      '--uxu-secondary': tokens.secondary,
      '--uxu-accent-glow': tokens.accentGlow,
      '--uxu-bg-canvas': tokens.bgCanvas,
      '--uxu-bg-elevated': tokens.bgElevated,
      '--uxu-bg-surface': tokens.surfaceTonal,
      '--uxu-surface-glass': tokens.surfaceGlass,
      '--uxu-surface-glass-hover': tokens.surfaceGlassHover,
      '--uxu-surface-tonal': tokens.surfaceTonal,
      '--uxu-surface-tonal-high': tokens.surfaceTonalHigh,
      '--uxu-surface-elevated': tokens.surfaceElevated,
      '--uxu-border-subtle': tokens.borderSubtle,
      '--uxu-border-strong': tokens.borderStrong,
      '--uxu-text-primary': tokens.textPrimary,
      '--uxu-text-secondary': tokens.textSecondary,
      '--uxu-text-muted': tokens.textMuted,
      '--uxu-code-bg': isDark ? '#0d1117' : '#f8fafc',
      '--uxu-code-text': isDark ? '#e2e8f0' : '#0f172a',
      '--uxu-code-border': isDark
        ? 'rgba(255, 255, 255, 0.1)'
        : 'rgba(15, 23, 42, 0.1)',
    } as React.CSSProperties;
  }, [prefs, previewMode]);

  return (
    <div className="uxu-doc-preview">
      <div className="uxu-doc-preview__bar">
        <span className="uxu-doc-preview__label">
          {isTR ? 'Önizleme' : 'Preview'}
        </span>

        <div className="uxu-doc-preview__actions">
          <div
            className="uxu-doc-mode-group"
            role="group"
            aria-label={isTR ? 'Önizleme teması' : 'Preview theme'}
          >
            <button
              type="button"
              aria-pressed={previewMode === 'light'}
              className={`uxu-doc-mode-btn${
                previewMode === 'light' ? ' is-active' : ''
              }`}
              onClick={() => setPreviewMode('light')}
            >
              <Sun size={12} aria-hidden="true" />
              <span>Light</span>
            </button>
            <button
              type="button"
              aria-pressed={previewMode === 'dark'}
              className={`uxu-doc-mode-btn${
                previewMode === 'dark' ? ' is-active' : ''
              }`}
              onClick={() => setPreviewMode('dark')}
            >
              <Moon size={12} aria-hidden="true" />
              <span>Dark</span>
            </button>
          </div>

          {playgroundId && onOpenPlayground && (
            <button
              type="button"
              className="uxu-doc-mode-btn"
              onClick={() => onOpenPlayground(playgroundId)}
            >
              <span>Playground</span>
              <ArrowUpRight size={12} aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      <div
        className="uxu-doc-preview__stage"
        data-theme={previewMode}
        style={stageStyle}
      >
        <div className={wide ? 'uxu-doc-demo-wide' : 'uxu-doc-demo-stack'}>
          {children}
        </div>
      </div>
    </div>
  );
};
