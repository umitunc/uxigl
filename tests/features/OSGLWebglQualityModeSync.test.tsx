// @vitest-environment jsdom
import React, { useState } from 'react';
import '@testing-library/jest-dom/vitest';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { ThemeProvider, useTheme } from '../../src/providers/ThemeProvider';
import { ToastProvider } from '../../src/providers/ToastProvider';
import { useLiquidGlassActive } from '../../src/providers/LiquidGlassContext';
import { QualityModeToggle } from '../../src/components/composites/QualityModeToggle';
import { OSWorkspaceShell, type OSWorkspaceApp } from '../../src/features/osgl';
import * as glassEngine from '../../src/components/liquid-glass/engine';
import * as osglEngine from '../../src/features/osgl/osglEngine';
import { saveOSGLState } from '../../src/features/osgl/types';

class NoopObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}

const originalResizeObserver = globalThis.ResizeObserver;
const originalIntersectionObserver = globalThis.IntersectionObserver;
const originalGetContext = HTMLCanvasElement.prototype.getContext;
const originalMatchMedia = window.matchMedia;

function InsideOSGLProbe() {
  const theme = useTheme();
  const liquidGlassActive = useLiquidGlassActive();
  return (
    <div data-testid="osgl-probe">
      <span data-testid="probe-webgl">{String(theme.preferences.webglEnabled)}</span>
      <span data-testid="probe-lg-active">{String(liquidGlassActive)}</span>
    </div>
  );
}

function Harness({
  initialWebgl,
  scopeKey = 'sync-test',
}: {
  initialWebgl: boolean;
  scopeKey?: string;
}) {
  const [view, setView] = useState<'osgl' | 'classic'>('osgl');
  const apps: OSWorkspaceApp[] = [
    {
      id: 'probe-app',
      label: 'Probe App',
      shortLabel: 'Probe',
      category: 'Test',
      defaultOpen: true,
      element: <InsideOSGLProbe />,
    },
  ];

  return (
    <ThemeProvider initialPreferences={{ webglEnabled: initialWebgl, reducedMotion: false }}>
      <ToastProvider>
        <QualityModeToggle data-testid="global-quality-toggle" />
        <button type="button" data-testid="switch-view" onClick={() => setView((v) => (v === 'osgl' ? 'classic' : 'osgl'))}>
          Switch
        </button>
        {view === 'osgl' ? (
          <OSWorkspaceShell
            apps={apps}
            widgets={[]}
            includeDefaultWidgets={false}
            storageScopeKey={scopeKey}
          />
        ) : (
          <div data-testid="classic-portal">
            <InsideOSGLProbe />
          </div>
        )}
      </ToastProvider>
    </ThemeProvider>
  );
}

beforeAll(() => {
  if (typeof globalThis.ResizeObserver === 'undefined') {
    globalThis.ResizeObserver = NoopObserver as unknown as typeof ResizeObserver;
  }
  if (typeof globalThis.IntersectionObserver === 'undefined') {
    globalThis.IntersectionObserver = NoopObserver as unknown as typeof IntersectionObserver;
  }
  window.matchMedia = vi.fn().mockImplementation((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    addListener: vi.fn(),
    removeListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })) as unknown as typeof window.matchMedia;
  HTMLCanvasElement.prototype.getContext = function mockGetContext(contextId: string) {
    if (contextId === 'webgl2') {
      return { getExtension: () => ({ loseContext: () => {} }) } as unknown as WebGL2RenderingContext;
    }
    return null;
  } as typeof HTMLCanvasElement.prototype.getContext;
});

beforeEach(() => {
  window.localStorage.clear();
  vi.restoreAllMocks();
  vi.spyOn(glassEngine, 'getGlassEngine').mockReturnValue(null);
  vi.spyOn(osglEngine, 'startOSWebGLWallpaper').mockReturnValue(() => {});
});

afterEach(() => {
  cleanup();
  window.localStorage.clear();
});

afterAll(() => {
  globalThis.ResizeObserver = originalResizeObserver;
  globalThis.IntersectionObserver = originalIntersectionObserver;
  HTMLCanvasElement.prototype.getContext = originalGetContext;
  window.matchMedia = originalMatchMedia;
});

describe('OSWorkspaceShell <-> ThemeProvider webglEnabled single source of truth', () => {
  it('syncs QualityModeToggle / theme.setWebglEnabled(false) into OSWorkspaceShell and LiquidGlassProvider', async () => {
    await act(async () => {
      render(<Harness initialWebgl={true} />);
    });

    expect(screen.getByTestId('probe-webgl')).toHaveTextContent('true');
    expect(screen.getByTestId('probe-lg-active')).toHaveTextContent('true');

    // Toggle global QualityModeToggle -> Performance Mode (webglEnabled=false)
    await act(async () => {
      fireEvent.click(screen.getByTestId('global-quality-toggle'));
    });

    expect(screen.getByTestId('probe-webgl')).toHaveTextContent('false');
    expect(screen.getByTestId('probe-lg-active')).toHaveTextContent('false');
  });

  it('propagates OSGL Theme Studio qualityMode change to ThemeProvider and preserves it in Classic Portal', async () => {
    await act(async () => {
      render(<Harness initialWebgl={false} />);
    });

    expect(screen.getByTestId('probe-webgl')).toHaveTextContent('false');
    expect(screen.getByTestId('probe-lg-active')).toHaveTextContent('false');

    // Open OSGL Theme Studio -> Performance tab -> switch to Quality Mode
    await act(async () => {
      fireEvent.click(screen.getByTestId('osgl-open-theme-studio-btn'));
    });
    await act(async () => {
      fireEvent.click(screen.getByRole('tab', { name: /Performans/i }));
    });
    const tabpanel = screen.getByRole('tabpanel');
    await act(async () => {
      fireEvent.click(within(tabpanel).getByRole('button', { name: /Kalite Modu/i }));
    });

    expect(screen.getByTestId('probe-webgl')).toHaveTextContent('true');
    expect(screen.getByTestId('probe-lg-active')).toHaveTextContent('true');

    // Save changes and switch to Classic Portal — webglEnabled stays true
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /Kaydet/i }));
      fireEvent.click(screen.getByTestId('switch-view'));
    });

    expect(screen.getByTestId('classic-portal')).toBeInTheDocument();
    expect(screen.getByTestId('probe-webgl')).toHaveTextContent('true');
    expect(screen.getByTestId('probe-lg-active')).toHaveTextContent('true');
  });

  it('restores prior webglEnabled state when discarding Theme Studio qualityMode preview', async () => {
    await act(async () => {
      render(<Harness initialWebgl={true} />);
    });

    expect(screen.getByTestId('probe-webgl')).toHaveTextContent('true');
    expect(screen.getByTestId('probe-lg-active')).toHaveTextContent('true');

    await act(async () => {
      fireEvent.click(screen.getByTestId('osgl-open-theme-studio-btn'));
    });
    await act(async () => {
      fireEvent.click(screen.getByRole('tab', { name: /Performans/i }));
    });
    const tabpanel = screen.getByRole('tabpanel');
    await act(async () => {
      fireEvent.click(within(tabpanel).getByRole('button', { name: /Performans Modu/i }));
    });

    // Live preview immediately reflects Performance Mode
    expect(screen.getByTestId('probe-webgl')).toHaveTextContent('false');
    expect(screen.getByTestId('probe-lg-active')).toHaveTextContent('false');

    // Discard restores prior Quality Mode (webglEnabled=true)
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /Vazgeç/i }));
    });

    expect(screen.getByTestId('probe-webgl')).toHaveTextContent('true');
    expect(screen.getByTestId('probe-lg-active')).toHaveTextContent('true');
  });

  it('migrates legacy savedState.qualityMode once only when ThemeProvider has no stored preference', async () => {
    saveOSGLState('legacy-scope', { qualityMode: 'quality' });
    await act(async () => {
      render(<Harness initialWebgl={false} scopeKey="legacy-scope" />);
    });

    expect(screen.getByTestId('probe-webgl')).toHaveTextContent('true');
    expect(screen.getByTestId('probe-lg-active')).toHaveTextContent('true');

    cleanup();
    // Once ThemeProvider has persisted webglEnabled=false, legacy OSGL qualityMode must NOT override it
    window.localStorage.setItem('uxu.theme.preferences', JSON.stringify({ webglEnabled: false }));
    saveOSGLState('explicit-scope', { qualityMode: 'quality' });
    await act(async () => {
      render(<Harness initialWebgl={false} scopeKey="explicit-scope" />);
    });

    expect(screen.getByTestId('probe-webgl')).toHaveTextContent('false');
    expect(screen.getByTestId('probe-lg-active')).toHaveTextContent('false');
  });
});
