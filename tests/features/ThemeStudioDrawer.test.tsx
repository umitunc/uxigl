// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach } from 'vitest';
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { ThemeStudioDrawer } from '../../src/features/theme-studio/ThemeStudioDrawer';
import { ThemeProvider } from '../../src/providers/ThemeProvider';

describe('ThemeStudioDrawer Feature Component', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  function renderStudio(open = true, onClose = vi.fn()) {
    const utils = render(
      <ThemeProvider initialPreferences={{ mode: 'dark', seedPalette: 'ocean' }}>
        <ThemeStudioDrawer open={open} onClose={onClose} />
      </ThemeProvider>
    );
    return { ...utils, onClose };
  }

  it('should render nothing when open is false', () => {
    renderStudio(false);
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('should render draggable dialog, title, active mode badge, and close button', () => {
    const { onClose } = renderStudio(true);

    expect(screen.getByRole('dialog')).toBeDefined();
    expect(screen.getByText('uxiGL Tema Stüdyosu')).toBeDefined();
    expect(screen.getByText('Aktif: DARK')).toBeDefined();

    const closeBtn = screen.getByRole('button', { name: /Paneli kapat/i });
    fireEvent.click(closeBtn);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('should switch between CSS Variables and ThemeProvider JSON export formats', () => {
    renderStudio(true);
    fireEvent.click(screen.getByRole('tab', { name: /Efektler & Dışa Aktar/i }));

    const codePre = () => document.querySelector('.uxu-theme-export-pre code')?.textContent ?? '';
    expect(codePre()).toContain(':root');
    expect(screen.getByRole('button', { name: /CSS Token Değişkenlerini Kopyala/i })).toBeDefined();

    // Switch to JSON
    fireEvent.click(screen.getByRole('tab', { name: /ThemeProvider JSON/i }));
    expect(codePre()).toContain('"mode"');
    expect(
      screen.getByRole('button', { name: /ThemeProvider JSON Yapılandırmasını Kopyala/i })
    ).toBeDefined();
  });

  it('should toggle reduced motion switch and reset preferences to defaults', () => {
    renderStudio(true);
    fireEvent.click(screen.getByRole('tab', { name: /Efektler & Dışa Aktar/i }));

    const motionSwitch = screen.getByRole('switch', { name: /Hareketi Azalt/i });
    expect(motionSwitch.getAttribute('aria-checked')).toBe('false');

    fireEvent.click(motionSwitch);
    expect(motionSwitch.getAttribute('aria-checked')).toBe('true');

    // Reset preferences
    fireEvent.click(screen.getByRole('button', { name: /Varsayılan Ayarlara Sıfırla/i }));
    expect(motionSwitch.getAttribute('aria-checked')).toBe('false');
  });
});
