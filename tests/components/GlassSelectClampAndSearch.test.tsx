// @vitest-environment jsdom
import React from 'react';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import {
  GlassSelect,
  computeSelectAvailableHeight,
  turkishSelectMatches,
} from '../../src/components/liquid-glass/glass-select';

class MockResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}

const originalResizeObserver = globalThis.ResizeObserver;
const originalMatchMedia = window.matchMedia;
const originalScrollIntoView = Element.prototype.scrollIntoView;

beforeAll(() => {
  if (typeof globalThis.ResizeObserver === 'undefined') {
    globalThis.ResizeObserver = MockResizeObserver as unknown as typeof ResizeObserver;
  }
  if (!Element.prototype.scrollIntoView) {
    Element.prototype.scrollIntoView = () => {};
  }
});

beforeEach(() => {
  document.documentElement.lang = 'tr';
  window.matchMedia = vi.fn().mockReturnValue({
    matches: false,
    media: '',
    onchange: null,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    addListener: vi.fn(),
    removeListener: vi.fn(),
    dispatchEvent: vi.fn(),
  } as unknown as MediaQueryList);
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  document.documentElement.lang = '';
});

afterAll(() => {
  globalThis.ResizeObserver = originalResizeObserver;
  window.matchMedia = originalMatchMedia;
  Element.prototype.scrollIntoView = originalScrollIntoView;
});

const cityOptions = [
  { value: 'ist', label: 'İstanbul' },
  { value: 'izm', label: 'İzmir' },
  { value: 'igd', label: 'Iğdır' },
  { value: 'sub', label: 'Şube Çıkışı' },
  { value: 'ogr', label: 'Öğrenci Ücreti' },
  { value: 'ank', label: 'Ankara' },
];

describe('GlassSelect viewport clamping & searchable Turkish filtering (#447)', () => {
  it('computes clamped available height above and below trigger so side="top" never overflows y < 0', () => {
    // Trigger positioned 160px from top edge in an 800px viewport
    const topTight = computeSelectAvailableHeight({ top: 160, bottom: 200 }, 800, 'top');
    // 160 - 12 (padding) - 12 (sideOffset) = 136px -> top edge lands at 160 - 12 - 136 = 12px >= 0
    expect(topTight.popupAvailable).toBe(136);
    expect(160 - 12 - topTight.popupAvailable).toBeGreaterThanOrEqual(0);

    // Trigger very close to bottom edge -> resolves to side="top" automatically
    const bottomEdge = computeSelectAvailableHeight({ top: 740, bottom: 780 }, 800, null);
    expect(bottomEdge.resolvedSide).toBe('top');
    expect(bottomEdge.popupAvailable).toBe(716);
    expect(bottomEdge.below).toBe(0);

    // Trigger with tiny room above (e.g. 20px) clamps safely at 0 without negative values
    const extremeTop = computeSelectAvailableHeight({ top: 20, bottom: 60 }, 800, 'top');
    expect(extremeTop.popupAvailable).toBe(0);
  });

  it('writes --available-height onto popup and listbox with max-h clamp and overflow-y-auto', async () => {
    Object.defineProperty(window, 'innerHeight', { value: 800, configurable: true });
    const { container } = render(
      <GlassSelect label="Şehir" options={cityOptions} />,
    );

    const trigger = container.querySelector('[data-glass-host]') as HTMLButtonElement;
    vi.spyOn(trigger, 'getBoundingClientRect').mockReturnValue(new DOMRect(40, 160, 240, 40));

    fireEvent.click(trigger);

    await waitFor(() => {
      const popup = document.querySelector('[data-glass-popup]') as HTMLElement | null;
      expect(popup).toBeTruthy();
      expect(popup?.hasAttribute('data-open')).toBe(true);
    });

    const popup = document.querySelector('[data-glass-popup]') as HTMLElement;
    const listbox = document.querySelector('[role="listbox"]') as HTMLElement;
    expect(listbox.className).toContain('max-h-[min(340px,var(--available-height,65vh))]');
    expect(listbox.className).toContain('overflow-y-auto');

    // Simulate flipping to side="top" and verify --available-height updates immediately
    popup.setAttribute('data-side', 'top');
    await waitFor(() => {
      expect(popup.style.getPropertyValue('--available-height')).toBe('136px');
      expect(listbox.style.getPropertyValue('--available-height')).toBe('124px');
    });
  });

  it('matches Turkish characters accurately with toLocaleLowerCase("tr-TR")', () => {
    expect(turkishSelectMatches('İstanbul', 'istanbul')).toBe(true);
    expect(turkishSelectMatches('İzmir', 'İZMİR')).toBe(true);
    expect(turkishSelectMatches('Iğdır', 'ığdır')).toBe(true);
    expect(turkishSelectMatches('Iğdır', 'IĞDIR')).toBe(true);
    expect(turkishSelectMatches('Şube Çıkışı', 'şube')).toBe(true);
    expect(turkishSelectMatches('Öğrenci Ücreti', 'öğrenci')).toBe(true);
    expect(turkishSelectMatches('Ankara', 'istanbul')).toBe(false);
  });

  it('remains backwards compatible with searchable={false} by default (no search input rendered)', async () => {
    const { container } = render(<GlassSelect label="Şehir" options={cityOptions} />);
    const trigger = container.querySelector('[data-glass-host]') as HTMLButtonElement;
    fireEvent.click(trigger);

    await waitFor(() => {
      expect(document.querySelector('[role="listbox"]')).toBeTruthy();
    });

    expect(document.querySelector('[data-glass-select-search]')).toBeNull();
  });

  it('renders sticky search box when searchable={true}, filters Turkish labels, supports keyboard selection & Escape, and shows empty state', async () => {
    const onValueChange = vi.fn();
    const { container } = render(
      <GlassSelect
        label="Şehir"
        options={cityOptions}
        searchable
        searchPlaceholder="Şehir ara..."
        onValueChange={onValueChange}
      />,
    );

    const trigger = container.querySelector('[data-glass-host]') as HTMLButtonElement;
    fireEvent.click(trigger);

    const searchInput = await screen.findByPlaceholderText('Şehir ara...');
    expect(searchInput).toBeTruthy();

    // Search bar sits outside the scrolling listbox so it stays sticky at top during scroll
    const searchBar = document.querySelector('[data-glass-select-search]') as HTMLElement;
    const listbox = document.querySelector('[role="listbox"]') as HTMLElement;
    expect(listbox.contains(searchBar)).toBe(false);

    // Filter with Turkish lowercase 'istanbul' -> matches 'İstanbul'
    fireEvent.change(searchInput, { target: { value: 'istanbul' } });
    await waitFor(() => {
      const visibleOptions = Array.from(document.querySelectorAll<HTMLElement>('[role="option"]')).filter(
        (el) => !el.hasAttribute('hidden'),
      );
      expect(visibleOptions.map((el) => el.textContent)).toEqual(['İstanbul']);
    });

    // Empty state when no option matches
    fireEvent.change(searchInput, { target: { value: 'eşleşmeyen-değer' } });
    await waitFor(() => {
      const emptyEl = document.querySelector('[data-glass-select-empty]');
      expect(emptyEl).toBeTruthy();
      expect(emptyEl?.textContent).toContain('Sonuç bulunamadı');
    });

    // Filter to 'ığdır' -> matches 'Iğdır', then navigate with ArrowDown + Enter to select
    fireEvent.change(searchInput, { target: { value: 'ığdır' } });
    await waitFor(() => {
      const visibleOptions = Array.from(document.querySelectorAll<HTMLElement>('[role="option"]')).filter(
        (el) => !el.hasAttribute('hidden'),
      );
      expect(visibleOptions.map((el) => el.textContent)).toEqual(['Iğdır']);
    });

    fireEvent.keyDown(searchInput, { key: 'ArrowDown' });
    fireEvent.keyDown(searchInput, { key: 'Enter' });

    await waitFor(() => {
      expect(onValueChange).toHaveBeenCalledWith('igd');
    });

    // Re-open and press Escape to close cleanly
    fireEvent.click(trigger);
    const reopenedInput = await screen.findByPlaceholderText('Şehir ara...');
    fireEvent.keyDown(reopenedInput, { key: 'Escape' });

    await waitFor(() => {
      const popup = document.querySelector('[data-glass-popup]');
      expect(!popup || !popup.hasAttribute('data-open')).toBe(true);
    });
  });
});
