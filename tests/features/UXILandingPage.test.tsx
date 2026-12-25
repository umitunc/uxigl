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

import { UXILandingPage } from '../../src/features/landing/UXILandingPage';

(globalThis as any).__UXIGL_VERSION__ = '2.8.1';

describe('UXILandingPage Feature Component', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  function renderLanding() {
    const onNavigate = vi.fn();
    const onOpenCommandPalette = vi.fn();
    const utils = render(
      <ThemeProvider initialPreferences={{ mode: 'dark' }}>
        <ToastProvider>
          <UXILandingPage
            onNavigate={onNavigate}
            onOpenCommandPalette={onOpenCommandPalette}
          />
        </ToastProvider>
      </ThemeProvider>
    );
    return { ...utils, onNavigate, onOpenCommandPalette };
  }

  it('should render landing page with default npm install command and switch package managers', () => {
    renderLanding();

    expect(screen.getByText('npm install truncgil-uxigl')).toBeDefined();

    // Switch to pnpm
    fireEvent.click(screen.getByRole('button', { name: /^pnpm$/i }));
    expect(screen.getByText('pnpm add truncgil-uxigl')).toBeDefined();

    // Switch to yarn
    fireEvent.click(screen.getByRole('button', { name: /^yarn$/i }));
    expect(screen.getByText('yarn add truncgil-uxigl')).toBeDefined();

    // Switch to bun
    fireEvent.click(screen.getByRole('button', { name: /^bun$/i }));
    expect(screen.getByText('bun add truncgil-uxigl')).toBeDefined();
  });

  it('should support switching live preview tabs (SheetGL & FileManGL)', () => {
    renderLanding();

    const sheetTab = screen.getByRole('tab', { name: /SheetGL/i });
    fireEvent.click(sheetTab);
    expect(screen.getByTestId('mock-sheetgl')).toBeDefined();

    const fileManTab = screen.getByRole('tab', { name: /FileManGL/i });
    fireEvent.click(fileManTab);
    expect(screen.getByTestId('mock-filemangl')).toBeDefined();
  });

  it('should toggle language between TR and EN', () => {
    renderLanding();

    const langBtn = screen.getByTitle('Switch to English');
    fireEvent.click(langBtn);
    expect(
      screen.getByText(/Single-command install: uxiGL \+ SheetGL \+ FileManGL/i)
    ).toBeDefined();
  });

  it('should omit raw route endpoints from visible CTA and footer link labels and expose QualityModeToggle', () => {
    renderLanding();

    const visibleLinks = screen.getAllByRole('link');
    for (const link of visibleLinks) {
      const text = (link.textContent ?? '').trim();
      expect(text).not.toMatch(/\/dashboard|\/components|\/docs/);
    }

    const qualityBtn = screen.getByTestId('landing-quality-toggle');
    expect(qualityBtn.getAttribute('aria-pressed')).toBe('false');
    fireEvent.click(qualityBtn);
    expect(qualityBtn.getAttribute('aria-pressed')).toBe('true');
    expect(document.documentElement.getAttribute('data-webgl')).toBe('true');
  });
});
