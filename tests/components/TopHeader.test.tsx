// @vitest-environment jsdom
import { describe, it, expect, vi } from 'vitest';
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { TopHeader } from '../../src/components/composites/TopHeader/TopHeader';
import { ThemeProvider } from '../../src/providers/ThemeProvider';
import { ToastProvider } from '../../src/providers/ToastProvider';

describe('TopHeader Composite Component', () => {
  function renderHeader(overrides: Partial<React.ComponentProps<typeof TopHeader>> = {}) {
    const props: React.ComponentProps<typeof TopHeader> = {
      breadcrumbs: [
        { id: 'c-1', label: 'Dashboard', href: '/dashboard', onClick: vi.fn() },
        { id: 'c-2', label: 'Bileşenler', href: '/components' },
      ],
      activeRoutePath: '/components/buttons',
      onOpenMobileMenu: vi.fn(),
      onOpenCommandPalette: vi.fn(),
      onOpenThemeStudio: vi.fn(),
      ...overrides,
    };

    const utils = render(
      <ThemeProvider initialPreferences={{ mode: 'dark' }}>
        <ToastProvider>
          <TopHeader {...props} />
        </ToastProvider>
      </ThemeProvider>
    );

    return { ...utils, props };
  }

  it('should render breadcrumbs, active route pill, and trigger header callbacks', () => {
    const { props } = renderHeader();

    expect(screen.getByText('Dashboard')).toBeDefined();
    expect(screen.getByText('Bileşenler')).toBeDefined();
    expect(screen.getByText('/components/buttons')).toBeDefined();

    // Command palette trigger
    fireEvent.click(screen.getByText('⌘K').closest('button') as HTMLButtonElement);
    expect(props.onOpenCommandPalette).toHaveBeenCalledTimes(1);

    // Theme studio button
    fireEvent.click(screen.getByText('Tema').closest('button') as HTMLButtonElement);
    expect(props.onOpenThemeStudio).toHaveBeenCalledTimes(1);

    // Mobile menu button
    fireEvent.click(screen.getByRole('button', { name: /Menüyü Aç/i }));
    expect(props.onOpenMobileMenu).toHaveBeenCalledTimes(1);
  });

  it('should open notification center, filter categories, mark all read, and push test notification', () => {
    renderHeader();

    const notifTrigger = screen.getByRole('button', { name: /Bildirim Merkezi/i });
    expect(notifTrigger.getAttribute('aria-expanded')).toBe('false');

    // Open popover
    fireEvent.click(notifTrigger);
    expect(notifTrigger.getAttribute('aria-expanded')).toBe('true');
    expect(screen.getByRole('dialog', { name: /Canlı Bildirim Merkezi/i })).toBeDefined();
    expect(screen.getByText('2 Yeni')).toBeDefined();

    // Filter by Finans
    fireEvent.click(screen.getByRole('button', { name: 'Finans' }));
    expect(screen.getByText(/e-Fatura #GIB-2026-8841 Onaylandı/i)).toBeDefined();
    expect(screen.queryByText(/SheetGL v1.0.21 Tema Senkronu/i)).toBeNull();

    // Mark all read
    fireEvent.click(screen.getByRole('button', { name: /Okundu/i }));
    expect(screen.queryByText('2 Yeni')).toBeNull();

    // Push live test notification
    fireEvent.click(screen.getByRole('button', { name: /Test/i }));
    expect(screen.getByText('1 Yeni')).toBeDefined();
  });

  it('should toggle dark/light theme mode when theme toggle button is clicked', () => {
    renderHeader();

    const toggleBtn = screen.getByRole('button', { name: /Karanlık\/Aydınlık Modu Değiştir/i });
    expect(toggleBtn.querySelector('.uxu-google-icon, .uxu-google-icon-svg-fallback')).not.toBeNull();
    const initialTheme = document.documentElement.getAttribute('data-theme');

    fireEvent.click(toggleBtn);
    expect(document.documentElement.getAttribute('data-theme')).not.toBe(initialTheme);
  });
});
