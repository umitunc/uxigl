// @vitest-environment jsdom
import React from 'react';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import {
  GlassBadge,
  GlassDateReel,
  GlassExpandButton,
  GlassInput,
  GlassSelect,
} from '../../src/components/liquid-glass';
import { OSAuroraCanvas } from '../../src/features/osgl';
import * as osglWallpapers from '../../src/features/osgl/osglWallpapers';
import { ThemeProvider } from '../../src/providers/ThemeProvider';
import type { IThemeEngine, IThemeStorageAdapter } from '../../src/core/contracts/ThemeContract';

const noopStorage: IThemeStorageAdapter = {
  loadPreferences: () => null,
  savePreferences: () => {},
  clearPreferences: () => {},
};

const noopThemeEngine: IThemeEngine = {
  applyTheme: () => {},
};

class MockResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}

function createMatchMediaStub(initialMatches: boolean) {
  let matches = initialMatches;
  const listeners = new Set<(e: MediaQueryListEvent) => void>();

  const mql = {
    get matches() {
      return matches;
    },
    media: '(prefers-reduced-motion: reduce)',
    onchange: null,
    addEventListener: vi.fn((type: string, cb: (e: MediaQueryListEvent) => void) => {
      if (type === 'change') listeners.add(cb);
    }),
    removeEventListener: vi.fn((type: string, cb: (e: MediaQueryListEvent) => void) => {
      if (type === 'change') listeners.delete(cb);
    }),
    addListener: vi.fn(),
    removeListener: vi.fn(),
    dispatchEvent: vi.fn(),
  } as unknown as MediaQueryList;

  window.matchMedia = vi.fn().mockReturnValue(mql);

  return {
    mql,
    setMatches(next: boolean) {
      matches = next;
      const event = { matches: next, media: mql.media } as MediaQueryListEvent;
      listeners.forEach((cb) => cb(event));
    },
  };
}

const originalResizeObserver = globalThis.ResizeObserver;
const originalMatchMedia = window.matchMedia;

beforeAll(() => {
  if (typeof globalThis.ResizeObserver === 'undefined') {
    globalThis.ResizeObserver = MockResizeObserver as unknown as typeof ResizeObserver;
  }
});

beforeEach(() => {
  createMatchMediaStub(false);
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  document.documentElement.removeAttribute('data-theme');
  document.documentElement.classList.remove('dark');
});

afterAll(() => {
  globalThis.ResizeObserver = originalResizeObserver;
  window.matchMedia = originalMatchMedia;
});

describe('Liquid Glass PR #42 features', () => {
  describe('GlassExpandButton', () => {
    it('renders tone="ink" by default with label, aria-label, size override and click handler', () => {
      const onClick = vi.fn();
      const { container } = render(
        <GlassExpandButton label="Back to Overview" onClick={onClick} />,
      );

      const group = container.querySelector('[data-glass-host]') as HTMLElement | null;
      expect(group).toBeTruthy();
      expect(group?.className).toContain('bg-neutral-900');

      const button = screen.getByRole('button');
      expect(button.className).toContain('h-9!');
      expect(button.className).toContain('min-w-9!');
      expect(container.textContent).toContain('Back to Overview');

      fireEvent.click(button);
      expect(onClick).toHaveBeenCalledTimes(1);
    });

    it('supports tone="glass", size="lg", and explicit aria-label', () => {
      const { container } = render(
        <GlassExpandButton
          label="Expand"
          aria-label="Expand workspace"
          tone="glass"
          size="lg"
        />,
      );

      const group = container.querySelector('[data-glass-host]') as HTMLElement | null;
      expect(group?.className).not.toContain('bg-neutral-900');
      expect(group?.getAttribute('aria-label')).toBe('Expand workspace');

      const button = screen.getByRole('button', { name: 'Expand workspace' });
      expect(button.className).not.toContain('h-9!');
    });
  });

  describe('OSAuroraCanvas', () => {
    it('switches data-os-aurora between Light and Dark DOM theme and respects veil={false}', () => {
      const cleanupFn = vi.fn();
      vi.spyOn(osglWallpapers, 'startOSWebGLWallpaper').mockReturnValue(cleanupFn);

      document.documentElement.setAttribute('data-theme', 'light');
      const { container, rerender, unmount } = render(<OSAuroraCanvas />);
      const root = container.querySelector('[data-os-aurora]') as HTMLElement;
      expect(root.getAttribute('data-os-aurora')).toBe('bigsur');
      expect(root.querySelectorAll('div').length).toBe(1);

      document.documentElement.setAttribute('data-theme', 'dark');
      rerender(<OSAuroraCanvas veil={false} />);
      expect(root.querySelectorAll('div').length).toBe(0);

      unmount();
      expect(cleanupFn).toHaveBeenCalledTimes(1);
    });

    it('uses ThemeProvider resolvedMode as single source of truth even when documentElement has .dark', () => {
      vi.spyOn(osglWallpapers, 'startOSWebGLWallpaper').mockReturnValue(() => {});
      document.documentElement.classList.add('dark');
      document.documentElement.setAttribute('data-theme', 'dark');

      const { container } = render(
        <ThemeProvider
          defaultMode="light"
          storageAdapter={noopStorage}
          themeEngine={noopThemeEngine}
        >
          <OSAuroraCanvas lightWallpaper="bigsur" darkWallpaper="midnight" />
        </ThemeProvider>,
      );

      const root = container.querySelector('[data-os-aurora]') as HTMLElement;
      expect(root.getAttribute('data-os-aurora')).toBe('bigsur');
    });

    it('passes reduced-motion pause callback to startOSWebGLWallpaper and cleans up listeners', () => {
      const cleanupFn = vi.fn();
      const spy = vi.spyOn(osglWallpapers, 'startOSWebGLWallpaper').mockReturnValue(cleanupFn);
      const media = createMatchMediaStub(true);

      const { unmount } = render(<OSAuroraCanvas />);
      expect(spy).toHaveBeenCalledTimes(1);
      const isPaused = spy.mock.calls[0][4];
      expect(typeof isPaused).toBe('function');
      expect(isPaused?.()).toBe(true);

      media.setMatches(false);
      expect(isPaused?.()).toBe(false);

      media.setMatches(true);
      expect(isPaused?.()).toBe(true);

      unmount();
      expect(cleanupFn).toHaveBeenCalledTimes(1);
      expect(media.mql.removeEventListener).toHaveBeenCalledWith('change', expect.any(Function));
    });
  });

  describe('GlassSelect', () => {
    const options = [
      { value: 'tr', label: 'Turkish' },
      { value: 'en', label: 'English' },
    ];

    it('defaults to align="start" with left-aligned label and no leading balance spacer', () => {
      const { container } = render(
        <GlassSelect label="Language" defaultValue="tr" options={options} />,
      );

      const trigger = container.querySelector('[data-glass-host]') as HTMLElement;
      expect(trigger.className).toContain('pl-5');
      expect(trigger.querySelector('.text-left')).toBeTruthy();
      expect(trigger.querySelector('.text-center')).toBeNull();
    });

    it('supports align="center" with balanced padding and centered value container', () => {
      const { container } = render(
        <GlassSelect label="Language" align="center" defaultValue="tr" options={options} />,
      );

      const trigger = container.querySelector('[data-glass-host]') as HTMLElement;
      expect(trigger.className).toContain('px-4');
      expect(trigger.querySelector('.text-center')).toBeTruthy();
    });
  });

  describe('GlassBadge', () => {
    it('renders size="md" capsule dimensions and tabular-nums class', () => {
      const { container } = render(<GlassBadge size="md">$49/mo</GlassBadge>);
      const badge = container.querySelector('[data-glass-host]') as HTMLElement;
      expect(badge).toBeTruthy();
      expect(badge.className).toContain('h-[34px]');
      expect(badge.className).toContain('w-[144px]');
      expect(badge.className).toContain('tabular-nums');
    });
  });

  describe('GlassInput', () => {
    it('applies custom finite height to host and droplet button', () => {
      const { container } = render(
        <GlassInput height={52} defaultValue="hello@uxigl.dev" aria-label="Email" />,
      );

      const host = container.querySelector('[data-glass-host]') as HTMLElement;
      const drop = container.querySelector('[data-glass-drop]') as HTMLElement;
      expect(host.style.height).toBe('52px');
      expect(drop.style.height).toBe('52px');
      expect(drop.style.width).toBe('52px');
    });

    it('falls back to size height for NaN/Infinity and guards negative spacer width on tiny heights', () => {
      const { container, rerender } = render(
        <GlassInput size="md" height={Number.NaN} defaultValue="abc" aria-label="Field" />,
      );
      let host = container.querySelector('[data-glass-host]') as HTMLElement;
      expect(host.style.height).toBe('40px');

      rerender(<GlassInput size="md" height={Number.POSITIVE_INFINITY} defaultValue="abc" aria-label="Field" />);
      host = container.querySelector('[data-glass-host]') as HTMLElement;
      expect(host.style.height).toBe('40px');

      rerender(<GlassInput size="lg" height={2} defaultValue="abc" aria-label="Field" />);
      host = container.querySelector('[data-glass-host]') as HTMLElement;
      expect(host.style.height).toBe('2px');
      const spacer = host.querySelector('span[aria-hidden]') as HTMLElement;
      expect(spacer.style.width).toBe('0px');
    });
  });

  describe('GlassDateReel', () => {
    it('completes intro immediately inside [data-glass-popup] so reels stay visible', () => {
      const { container } = render(
        <div data-glass-popup="">
          <GlassDateReel mode="date" defaultValue="2026-12-10" aria-label="Meeting date" />
        </div>,
      );

      expect(container.querySelector('[data-reel-intro]')).toBeNull();
    });

    it('keeps focus ring visible after Enter/Space global keydown and clears data-pressed on key navigation', () => {
      const { container } = render(
        <div data-glass-popup="">
          <GlassDateReel mode="date" defaultValue="2026-12-10" aria-label="Schedule date" />
        </div>,
      );

      const input = container.querySelector('input') as HTMLInputElement;
      expect(input).toBeTruthy();

      // Enter key prior to focus should be recognized as keyboard navigation (no data-pressed suppression)
      fireEvent.keyDown(window, { key: 'Enter' });
      fireEvent.focus(input);
      expect('pressed' in input.dataset).toBe(false);

      // Simulate pointer-suppressed focus state, then verify key navigation clears data-pressed
      input.dataset.pressed = '';
      expect('pressed' in input.dataset).toBe(true);
      fireEvent.keyDown(input, { key: 'ArrowUp' });
      expect('pressed' in input.dataset).toBe(false);

      // Space key should also register as keyboard navigation
      fireEvent.blur(input);
      fireEvent.keyDown(window, { key: ' ' });
      fireEvent.focus(input);
      expect('pressed' in input.dataset).toBe(false);
    });
  });
});
