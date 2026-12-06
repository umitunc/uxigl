// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach } from 'vitest';
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { ThemeProvider } from '../../src/providers/ThemeProvider';
import { ToastProvider } from '../../src/providers/ToastProvider';

vi.mock('sheetgl', () => ({
  SheetGL: () => <div data-testid="mock-sheetgl" />,
}));
vi.mock('filemangl/style.css', () => ({}));
vi.mock('filemangl', () => ({
  DEFAULT_FILE_MANAGER_CONFIG: { theme: 'dark', defaultViewMode: 'large_icons' },
  I18nProvider: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  FileManGL: () => <div data-testid="mock-filemangl" />,
}));

import { InteractivePlayground } from '../../src/features/playground/InteractivePlayground';

describe('InteractivePlayground Feature Component', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  function renderPlayground(selectedComponentId = 'button') {
    const onSelectComponent = vi.fn();
    const onOpenCommandPalette = vi.fn();
    const utils = render(
      <ThemeProvider initialPreferences={{ mode: 'dark' }}>
        <ToastProvider>
          <InteractivePlayground
            selectedComponentId={selectedComponentId}
            onSelectComponent={onSelectComponent}
            onOpenCommandPalette={onOpenCommandPalette}
          />
        </ToastProvider>
      </ThemeProvider>
    );
    return { ...utils, onSelectComponent, onOpenCommandPalette };
  }

  it('should render button playground with live preview and generated code block', () => {
    const { container } = renderPlayground('button');

    expect(screen.getAllByText(/Button/i).length).toBeGreaterThan(0);
    expect(container.querySelector('pre code')).not.toBeNull();
  });

  it('should render input playground with mask and validation controls', () => {
    renderPlayground('input');

    expect(screen.getAllByText(/Input/i).length).toBeGreaterThan(0);
    expect(screen.getByDisplayValue('uxi@design.system')).toBeDefined();
  });

  it('should render switch and card playgrounds cleanly', () => {
    const { rerender } = renderPlayground('switch');
    expect(screen.getAllByText(/Switch/i).length).toBeGreaterThan(0);

    rerender(
      <ThemeProvider initialPreferences={{ mode: 'dark' }}>
        <ToastProvider>
          <InteractivePlayground
            selectedComponentId="card"
            onSelectComponent={vi.fn()}
            onOpenCommandPalette={vi.fn()}
          />
        </ToastProvider>
      </ThemeProvider>
    );
    expect(screen.getAllByText(/Card/i).length).toBeGreaterThan(0);
  });
});
