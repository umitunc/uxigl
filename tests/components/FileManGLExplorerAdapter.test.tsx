// @vitest-environment jsdom
import { describe, it, expect, vi } from 'vitest';
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { ThemeProvider } from '../../src/providers/ThemeProvider';

vi.mock('filemangl/style.css', () => ({}));
vi.mock('filemangl', () => ({
  DEFAULT_FILE_MANAGER_CONFIG: {
    volumeName: 'Default VFS',
    mountPath: '/',
    theme: 'dark',
    defaultViewMode: 'large_icons',
    enableDualPane: false,
    enableRibbonToolbar: true,
    enableDetailsInspector: true,
    enableWebGLAcceleration: false,
  },
  I18nProvider: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="mock-i18n">{children}</div>
  ),
  FileManGL: ({ config }: { config: any }) => (
    <div
      data-testid="mock-filemangl"
      data-theme={config.theme}
      data-view={config.defaultViewMode}
      data-dual={String(Boolean(config.enableDualPane))}
      data-webgl={String(Boolean(config.enableWebGLAcceleration))}
      data-radius={config.borderRadius}
    />
  ),
}));

import { FileManGLExplorerAdapter } from '../../src/components/composites/FileManGLExplorerAdapter/FileManGLExplorerAdapter';

describe('FileManGLExplorerAdapter Composite Component', () => {
  it('should synchronize uxiGL ThemeProvider tokens into FileManGL config', () => {
    window.localStorage.clear();
    render(
      <ThemeProvider
        initialPreferences={{
          mode: 'dark',
          radiusScale: 'pill',
          webglEnabled: true,
        }}
      >
        <FileManGLExplorerAdapter defaultViewMode="details" />
      </ThemeProvider>
    );

    const fm = screen.getByTestId('mock-filemangl');
    expect(fm.getAttribute('data-theme')).toBe('dark');
    expect(fm.getAttribute('data-view')).toBe('details');
    expect(fm.getAttribute('data-radius')).toBe('pill');
    expect(fm.getAttribute('data-webgl')).toBe('false');
  });

  it('should render quick toolbar, switch view modes, enable WebGL acceleration, and toggle dual-pane', () => {
    window.localStorage.clear();
    render(
      <ThemeProvider initialPreferences={{ mode: 'light', webglEnabled: true }}>
        <FileManGLExplorerAdapter showQuickToolbar defaultViewMode="large_icons" />
      </ThemeProvider>
    );

    const fm = () => screen.getByTestId('mock-filemangl');
    expect(fm().getAttribute('data-theme')).toBe('light');
    expect(fm().getAttribute('data-view')).toBe('large_icons');
    expect(fm().getAttribute('data-dual')).toBe('false');

    // Switch to 3D Spatial WebGL -> enables WebGL acceleration
    fireEvent.click(screen.getByRole('button', { name: /3D Spatial WebGL/i }));
    expect(fm().getAttribute('data-view')).toBe('webgl_spatial');
    expect(fm().getAttribute('data-webgl')).toBe('true');

    // Switch to Disk Map -> keeps WebGL acceleration active
    fireEvent.click(screen.getByRole('button', { name: /Disk Haritası/i }));
    expect(fm().getAttribute('data-view')).toBe('webgl_diskmap');
    expect(fm().getAttribute('data-webgl')).toBe('true');

    // Switch back to Grid -> disables WebGL acceleration
    fireEvent.click(screen.getByRole('button', { name: /^Grid$/i }));
    expect(fm().getAttribute('data-view')).toBe('large_icons');
    expect(fm().getAttribute('data-webgl')).toBe('false');

    // Toggle Dual-Pane
    fireEvent.click(screen.getByRole('button', { name: /Çift Panel \(Dual-Pane\)/i }));
    expect(fm().getAttribute('data-dual')).toBe('true');
  });
});
