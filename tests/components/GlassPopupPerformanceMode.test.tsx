// @vitest-environment jsdom
import React from 'react';
import '@testing-library/jest-dom/vitest';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import * as glassEngine from '../../src/components/liquid-glass/engine';
import type { GlassEngine, GlassView } from '../../src/components/liquid-glass/engine';
import {
  GlassDropdownMenu,
  GlassDropdownMenuContent,
  GlassDropdownMenuItem,
  GlassDropdownMenuTrigger,
  GlassMenu,
  GlassMenuContent,
  GlassMenuItem,
  GlassMenuTrigger,
  GlassPopover,
  GlassPopoverContent,
  GlassPopoverTrigger,
  GlassSelect,
} from '../../src/components/liquid-glass';
import { LiquidGlassProvider } from '../../src/providers/LiquidGlassContext';

class NoopObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}

const originalResizeObserver = globalThis.ResizeObserver;
const originalIntersectionObserver = globalThis.IntersectionObserver;
const originalGetContext = HTMLCanvasElement.prototype.getContext;

function createMockEngine(): { engine: GlassEngine; added: GlassView[]; removed: GlassView[] } {
  const added: GlassView[] = [];
  const removed: GlassView[] = [];
  const engine: GlassEngine = {
    add: (view) => { added.push(view); },
    remove: (view) => { removed.push(view); },
    wake: vi.fn(),
    drive: vi.fn(),
    resolveColor: () => [1, 1, 1, 1],
  };
  return { engine, added, removed };
}

beforeAll(() => {
  if (typeof globalThis.ResizeObserver === 'undefined') {
    globalThis.ResizeObserver = NoopObserver as unknown as typeof ResizeObserver;
  }
  if (typeof globalThis.IntersectionObserver === 'undefined') {
    globalThis.IntersectionObserver = NoopObserver as unknown as typeof IntersectionObserver;
  }
  HTMLCanvasElement.prototype.getContext = function mockGetContext(contextId: string) {
    if (contextId === 'webgl2') {
      return { getExtension: () => ({ loseContext: () => {} }) } as unknown as WebGL2RenderingContext;
    }
    if (contextId === '2d') {
      return { clearRect: () => {} } as unknown as CanvasRenderingContext2D;
    }
    return null;
  } as typeof HTMLCanvasElement.prototype.getContext;
});

beforeEach(() => { vi.restoreAllMocks(); });
afterEach(() => {
  cleanup();
  document.documentElement.classList.remove('dark');
  document.documentElement.removeAttribute('data-theme');
});

afterAll(() => {
  globalThis.ResizeObserver = originalResizeObserver;
  globalThis.IntersectionObserver = originalIntersectionObserver;
  HTMLCanvasElement.prototype.getContext = originalGetContext;
});

describe('GlassPopup Performance Mode (active={false}) fallback & live toggle', () => {
  it('sets data-glass-off, skips canvas, and keeps GlassSelect options visible in performance mode', async () => {
    render(
      <LiquidGlassProvider active={false}>
        <GlassSelect
          label="Hesap"
          placeholder="Seçiniz"
          options={[
            { value: 'kasa', label: 'Ana Kasa' },
            { value: 'banka', label: 'Ziraat Bankası' },
          ]}
        />
      </LiquidGlassProvider>,
    );

    fireEvent.click(screen.getByRole('combobox'));

    const popup = await waitFor(() => {
      const el = document.querySelector<HTMLElement>('[data-glass-popup]');
      expect(el).toBeTruthy();
      expect(el).not.toHaveAttribute('data-starting-style');
      return el!;
    });

    expect(popup).toHaveAttribute('data-glass-off', '');
    expect(document.querySelectorAll('canvas')).toHaveLength(0);
    const listbox = popup.querySelector<HTMLElement>('[role="listbox"]');
    expect(listbox).toBeTruthy();
    expect(getComputedStyle(listbox!).opacity).not.toBe('0');
    expect(screen.getByText('Ana Kasa')).toBeInTheDocument();
    expect(screen.getByText('Ziraat Bankası')).toBeInTheDocument();
  });

  it('sets data-glass-off, skips canvas, and keeps GlassPopover content visible in performance mode', async () => {
    render(
      <LiquidGlassProvider active={false}>
        <GlassPopover defaultOpen>
          <GlassPopoverTrigger>Filtreler</GlassPopoverTrigger>
          <GlassPopoverContent>
            <div>Tarih Aralığı</div>
          </GlassPopoverContent>
        </GlassPopover>
      </LiquidGlassProvider>,
    );

    const popup = await waitFor(() => {
      const el = document.querySelector<HTMLElement>('[data-glass-popup]');
      expect(el).toBeTruthy();
      expect(el).not.toHaveAttribute('data-starting-style');
      return el!;
    });

    expect(popup).toHaveAttribute('data-glass-off', '');
    expect(document.querySelectorAll('canvas')).toHaveLength(0);
    const list = popup.querySelector<HTMLElement>('[data-glass-list]');
    expect(list).toBeTruthy();
    expect(getComputedStyle(list!).opacity).not.toBe('0');
    expect(screen.getByText('Tarih Aralığı')).toBeInTheDocument();
  });

  it('sets data-glass-off, skips canvas, and keeps GlassDropdownMenu & GlassMenu items visible in performance mode', async () => {
    render(
      <LiquidGlassProvider active={false}>
        <GlassDropdownMenu defaultOpen>
          <GlassDropdownMenuTrigger>İşlemler</GlassDropdownMenuTrigger>
          <GlassDropdownMenuContent>
            <GlassDropdownMenuItem>Düzenle</GlassDropdownMenuItem>
          </GlassDropdownMenuContent>
        </GlassDropdownMenu>
        <GlassMenu defaultOpen>
          <GlassMenuTrigger>Menü</GlassMenuTrigger>
          <GlassMenuContent>
            <GlassMenuItem>Arşivle</GlassMenuItem>
          </GlassMenuContent>
        </GlassMenu>
      </LiquidGlassProvider>,
    );

    const popups = await waitFor(() => {
      const els = Array.from(document.querySelectorAll<HTMLElement>('[data-glass-popup]'));
      expect(els).toHaveLength(2);
      for (const el of els) {
        expect(el).not.toHaveAttribute('data-starting-style');
      }
      return els;
    });

    for (const popup of popups) {
      expect(popup).toHaveAttribute('data-glass-off', '');
      const list = popup.querySelector<HTMLElement>('[data-glass-list]');
      expect(list).toBeTruthy();
      expect(getComputedStyle(list!).opacity).not.toBe('0');
    }
    expect(document.querySelectorAll('canvas')).toHaveLength(0);
    expect(screen.getByText('Düzenle')).toBeInTheDocument();
    expect(screen.getByText('Arşivle')).toBeInTheDocument();
  });

  it('preserves Quality Mode WebGL flow and cleans up styles cleanly on live Quality <-> Performance toggle', async () => {
    const { engine, added, removed } = createMockEngine();
    vi.spyOn(glassEngine, 'getGlassEngine').mockReturnValue(engine);

    const ui = (active: boolean) => (
      <LiquidGlassProvider active={active}>
        <GlassPopover defaultOpen>
          <GlassPopoverTrigger>Özet</GlassPopoverTrigger>
          <GlassPopoverContent>
            <div>Detay İçerik</div>
          </GlassPopoverContent>
        </GlassPopover>
      </LiquidGlassProvider>
    );

    const { rerender } = render(ui(true));

    const popup = await waitFor(() => {
      const el = document.querySelector<HTMLElement>('[data-glass-popup]');
      expect(el).toBeTruthy();
      return el!;
    });
    const list = popup.querySelector<HTMLElement>('[data-glass-list]');
    const shadow = popup.querySelector<HTMLElement>('[data-glass-card-shadow]');
    expect(list).toBeTruthy();
    expect(shadow).toBeTruthy();

    // Quality Mode: WebGL active -> no data-glass-off, trigger + surface canvases mounted
    expect(popup).not.toHaveAttribute('data-glass-off');
    expect(document.querySelectorAll('canvas')).toHaveLength(2);
    expect(added).toHaveLength(2);

    // Simulate inline styles written by WebGL frames before toggling to Performance Mode
    popup.style.setProperty('--glass-out', '1');
    popup.style.setProperty('--glass-items', '1');
    popup.dataset.glassArriving = '';
    list!.style.setProperty('--glass-ride-y', '4.00px');
    shadow!.style.setProperty('inset', '2px 2px 2px 2px');
    shadow!.style.setProperty('border-radius', '24px');
    shadow!.style.setProperty('opacity', '0.5');

    // Live toggle: Quality -> Performance
    rerender(ui(false));

    expect(popup).toHaveAttribute('data-glass-off', '');
    expect(popup).toHaveAttribute('data-glass-tone', 'light');
    expect(document.querySelectorAll('canvas')).toHaveLength(0);
    expect(removed).toHaveLength(2);
    expect(popup.style.getPropertyValue('--glass-out')).toBe('');
    expect(popup.style.getPropertyValue('--glass-items')).toBe('');
    expect(popup).not.toHaveAttribute('data-glass-arriving');
    expect(list!.style.getPropertyValue('--glass-ride-y')).toBe('');
    expect(shadow!.style.getPropertyValue('inset')).toBe('');
    expect(shadow!.style.getPropertyValue('border-radius')).toBe('');
    expect(shadow!.style.getPropertyValue('opacity')).toBe('');

    // Live toggle: Performance -> Quality (cleans up fallback tone & observer)
    rerender(ui(true));

    expect(popup).not.toHaveAttribute('data-glass-off');
    expect(popup).not.toHaveAttribute('data-glass-tone');
    expect(document.querySelectorAll('canvas')).toHaveLength(2);
    expect(added).toHaveLength(4);
  });

  it('syncs data-glass-tone="dark" for .dark and data-theme="dark", updates live, and injects WCAG contrast CSS', async () => {
    document.documentElement.classList.add('dark');
    const { unmount } = render(
      <LiquidGlassProvider active={false}>
        <GlassSelect label="Hesap" options={[{ value: 'kasa', label: 'Ana Kasa' }]} />
        <GlassPopover defaultOpen>
          <GlassPopoverTrigger>Filtre</GlassPopoverTrigger>
          <GlassPopoverContent><div>İçerik</div></GlassPopoverContent>
        </GlassPopover>
        <GlassDropdownMenu defaultOpen>
          <GlassDropdownMenuTrigger>Menü</GlassDropdownMenuTrigger>
          <GlassDropdownMenuContent><GlassDropdownMenuItem>Sil</GlassDropdownMenuItem></GlassDropdownMenuContent>
        </GlassDropdownMenu>
      </LiquidGlassProvider>,
    );

    fireEvent.click(screen.getByRole('combobox'));

    const popups = await waitFor(() => {
      const els = Array.from(document.querySelectorAll<HTMLElement>('[data-glass-popup]'));
      expect(els).toHaveLength(3);
      return els;
    });

    for (const el of popups) {
      expect(el).toHaveAttribute('data-glass-off', '');
      expect(el).toHaveAttribute('data-glass-tone', 'dark');
    }

    const stylesText = Array.from(document.querySelectorAll('style')).map((s) => s.textContent ?? '').join('\n');
    expect(stylesText).toContain('[data-glass-popup][data-glass-off]{background:rgb(255 255 255 / .86);color:rgb(23 23 23);');
    expect(stylesText).toContain(':is(.dark,[data-theme=dark]) [data-glass-popup][data-glass-off]{background:rgb(23 23 23 / .86);color:rgb(245 245 245);');

    // Live Dark -> Light via class removal
    document.documentElement.classList.remove('dark');
    await waitFor(() => {
      for (const el of popups) expect(el).toHaveAttribute('data-glass-tone', 'light');
    });

    // Live Light -> Dark via data-theme="dark"
    document.documentElement.setAttribute('data-theme', 'dark');
    await waitFor(() => {
      for (const el of popups) expect(el).toHaveAttribute('data-glass-tone', 'dark');
    });

    // Cleanup on unmount disconnects observer without throwing on later theme mutations
    unmount();
    document.documentElement.setAttribute('data-theme', 'light');
  });
});
