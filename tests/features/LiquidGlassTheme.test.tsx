// @vitest-environment jsdom
import React, { useMemo } from 'react';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom/vitest';

vi.hoisted(() => {
  (globalThis as unknown as { __UXIGL_VERSION__: string }).__UXIGL_VERSION__ = '3.2.5';
});

import { ThemeProvider, useTheme } from '../../src/providers/ThemeProvider';
import { StudioEffectsAndExportTab } from '../../src/features/theme-studio/StudioEffectsAndExportTab';
import { AppearanceTab } from '../../src/features/osgl/theme-studio/AppearanceAndWallpaperTabs';
import { useThemeStudioDraft } from '../../src/features/osgl/theme-studio/useThemeStudioDraft';
import type { OSThemeStudioProps } from '../../src/features/osgl/theme-studio/themeStudioTypes';

function LiquidGlassProbe() {
  const { preferences, setLiquidGlass, setReducedMotion } = useTheme();
  return (
    <div>
      <span data-testid="liquid-glass-val">{String(Boolean(preferences.liquidGlass))}</span>
      <span data-testid="reduced-motion-val">{String(preferences.reducedMotion)}</span>
      <button type="button" onClick={() => setLiquidGlass(true)}>
        Enable Liquid Glass
      </button>
      <button type="button" onClick={() => setLiquidGlass(false)}>
        Disable Liquid Glass
      </button>
      <button type="button" onClick={() => setReducedMotion(true)}>
        Enable Reduced Motion
      </button>
      <button type="button" onClick={() => setReducedMotion(false)}>
        Disable Reduced Motion
      </button>
    </div>
  );
}

function EffectsTabHarness() {
  const theme = useTheme();
  return (
    <div>
      <span data-testid="effects-lg-val">{String(Boolean(theme.preferences.liquidGlass))}</span>
      <StudioEffectsAndExportTab theme={theme} />
    </div>
  );
}

const NOOP = () => {};

function OSGLDraftHarness() {
  const theme = useTheme();
  const baseProps = useMemo<OSThemeStudioProps>(
    () => ({
      theme,
      wallpaper: 'sequoia',
      setWallpaper: NOOP,
      bgMode: 'aurora',
      setBgMode: NOOP,
      solidBgColor: '#0f172a',
      setSolidBgColor: NOOP,
      bgGradColor1: '#1d4ed8',
      setBgGradColor1: NOOP,
      bgGradColor2: '#06b6d4',
      setBgGradColor2: NOOP,
      customBgUrl: '',
      setCustomBgUrl: NOOP,
      uploadedBgDataUrl: '',
      setUploadedBgDataUrl: NOOP,
      qualityMode: 'quality',
      setQualityMode: NOOP,
      dockVisible: true,
      setDockVisible: NOOP,
      widgetsVisible: true,
      setWidgetsVisible: NOOP,
      windowAnimation: true,
      setWindowAnimation: NOOP,
      iconBgStyle: 'vivid',
      setIconBgStyle: NOOP,
      iconSizePx: 54,
      setIconSizePx: NOOP,
    }),
    [theme]
  );

  const draft = useThemeStudioDraft(baseProps);

  return (
    <div>
      <span data-testid="draft-dirty">{String(draft.isDirty)}</span>
      <span data-testid="provider-lg-val">{String(Boolean(theme.preferences.liquidGlass))}</span>
      <button type="button" onClick={draft.saveChanges}>
        Save Draft
      </button>
      <button type="button" onClick={draft.discardChanges}>
        Discard Draft
      </button>
      <button type="button" onClick={() => draft.resetTabToDefaults('appearance')}>
        Reset Appearance
      </button>
      <AppearanceTab theme={draft.draftProps.theme} />
    </div>
  );
}

function resetRootAttributes() {
  document.documentElement.removeAttribute('data-liquid-glass');
  document.documentElement.removeAttribute('data-reduced-motion');
  document.documentElement.removeAttribute('data-theme');
  document.documentElement.removeAttribute('data-webgl');
}

describe('Liquid Glass Opt-In Theme Architecture', () => {
  beforeEach(() => {
    window.localStorage.clear();
    resetRootAttributes();
  });

  afterEach(() => {
    cleanup();
    window.localStorage.clear();
    resetRootAttributes();
    vi.restoreAllMocks();
  });

  it('defaults liquidGlass to false and supports defaultLiquidGlass={true} shorthand prop', () => {
    const { unmount } = render(
      <ThemeProvider initialUserScopeKey="lg-default-test">
        <LiquidGlassProbe />
      </ThemeProvider>
    );

    expect(screen.getByTestId('liquid-glass-val')).toHaveTextContent('false');
    expect(document.documentElement.getAttribute('data-liquid-glass')).toBe('false');

    unmount();
    window.localStorage.clear();
    resetRootAttributes();

    render(
      <ThemeProvider initialUserScopeKey="lg-shorthand-test" defaultLiquidGlass={true}>
        <LiquidGlassProbe />
      </ThemeProvider>
    );

    expect(screen.getByTestId('liquid-glass-val')).toHaveTextContent('true');
    expect(document.documentElement.getAttribute('data-liquid-glass')).toBe('true');
  });

  it('toggles liquidGlass at runtime, persists across remount, and cleanly disables back to false', async () => {
    const user = userEvent.setup();

    const { unmount } = render(
      <ThemeProvider initialUserScopeKey="lg-persist-test">
        <LiquidGlassProbe />
      </ThemeProvider>
    );

    expect(document.documentElement.getAttribute('data-liquid-glass')).toBe('false');

    await user.click(screen.getByRole('button', { name: 'Enable Liquid Glass' }));
    expect(screen.getByTestId('liquid-glass-val')).toHaveTextContent('true');
    expect(document.documentElement.getAttribute('data-liquid-glass')).toBe('true');

    // Unmount and remount with the same scope key to verify persistence
    unmount();
    resetRootAttributes();

    render(
      <ThemeProvider initialUserScopeKey="lg-persist-test">
        <LiquidGlassProbe />
      </ThemeProvider>
    );

    expect(screen.getByTestId('liquid-glass-val')).toHaveTextContent('true');
    expect(document.documentElement.getAttribute('data-liquid-glass')).toBe('true');

    // Disable back to false
    await user.click(screen.getByRole('button', { name: 'Disable Liquid Glass' }));
    expect(screen.getByTestId('liquid-glass-val')).toHaveTextContent('false');
    expect(document.documentElement.getAttribute('data-liquid-glass')).toBe('false');
  });

  it('automatically disables data-liquid-glass when reducedMotion is enabled and restores it when disabled', async () => {
    const user = userEvent.setup();

    render(
      <ThemeProvider initialUserScopeKey="lg-motion-test" defaultLiquidGlass={true}>
        <LiquidGlassProbe />
      </ThemeProvider>
    );

    expect(document.documentElement.getAttribute('data-liquid-glass')).toBe('true');
    expect(document.documentElement.getAttribute('data-reduced-motion')).toBe('false');

    await user.click(screen.getByRole('button', { name: 'Enable Reduced Motion' }));
    expect(document.documentElement.getAttribute('data-reduced-motion')).toBe('true');
    expect(document.documentElement.getAttribute('data-liquid-glass')).toBe('false');

    await user.click(screen.getByRole('button', { name: 'Disable Reduced Motion' }));
    expect(document.documentElement.getAttribute('data-reduced-motion')).toBe('false');
    expect(document.documentElement.getAttribute('data-liquid-glass')).toBe('true');
  });

  it('StudioEffectsAndExportTab: renders unchecked Liquid Glass switch by default and toggles data-liquid-glass on click', async () => {
    const user = userEvent.setup();

    render(
      <ThemeProvider initialUserScopeKey="lg-effects-tab-test">
        <EffectsTabHarness />
      </ThemeProvider>
    );

    const lgSwitch = screen.getByRole('switch', { name: /Liquid Glass Yüzey Efekti/i });
    expect(lgSwitch).toHaveAttribute('aria-checked', 'false');
    expect(document.documentElement.getAttribute('data-liquid-glass')).toBe('false');

    await user.click(lgSwitch);
    expect(lgSwitch).toHaveAttribute('aria-checked', 'true');
    expect(screen.getByTestId('effects-lg-val')).toHaveTextContent('true');
    expect(document.documentElement.getAttribute('data-liquid-glass')).toBe('true');
  });

  it('OSGL AppearanceTab + useThemeStudioDraft: tracks dirty state, discards, saves, and resets liquidGlass to false', async () => {
    const user = userEvent.setup();

    render(
      <ThemeProvider initialUserScopeKey="lg-osgl-draft-test">
        <OSGLDraftHarness />
      </ThemeProvider>
    );

    const lgSwitch = screen.getByRole('switch', { name: /Liquid Glass Yüzey Efekti/i });
    expect(lgSwitch).toHaveAttribute('aria-checked', 'false');
    expect(screen.getByTestId('draft-dirty')).toHaveTextContent('false');

    // Toggle on -> draft becomes dirty and previews live
    await user.click(lgSwitch);
    expect(lgSwitch).toHaveAttribute('aria-checked', 'true');
    expect(screen.getByTestId('draft-dirty')).toHaveTextContent('true');
    expect(document.documentElement.getAttribute('data-liquid-glass')).toBe('true');

    // Discard restores previous value
    await user.click(screen.getByRole('button', { name: 'Discard Draft' }));
    expect(lgSwitch).toHaveAttribute('aria-checked', 'false');
    expect(screen.getByTestId('draft-dirty')).toHaveTextContent('false');
    expect(document.documentElement.getAttribute('data-liquid-glass')).toBe('false');

    // Toggle on again and save commits to ThemeProvider
    await user.click(lgSwitch);
    expect(screen.getByTestId('draft-dirty')).toHaveTextContent('true');
    await user.click(screen.getByRole('button', { name: 'Save Draft' }));
    expect(screen.getByTestId('draft-dirty')).toHaveTextContent('false');
    expect(screen.getByTestId('provider-lg-val')).toHaveTextContent('true');
    expect(document.documentElement.getAttribute('data-liquid-glass')).toBe('true');

    // Reset appearance tab resets liquidGlass back to false
    await user.click(screen.getByRole('button', { name: 'Reset Appearance' }));
    expect(lgSwitch).toHaveAttribute('aria-checked', 'false');
    expect(document.documentElement.getAttribute('data-liquid-glass')).toBe('false');
  });
});
