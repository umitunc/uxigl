// @vitest-environment jsdom
import React from 'react';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import '@testing-library/jest-dom/vitest';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, render, screen } from '@testing-library/react';
import * as glassEngine from '../../src/components/liquid-glass/engine';
import {
  GlassAccordion,
  GlassAccordionContent,
  GlassAccordionItem,
  GlassAccordionTrigger,
  GlassActionButton,
  GlassBadge,
  GlassButton,
  GlassButtonGroup,
  GlassButtonGroupItem,
  GlassCard,
  GlassCheckbox,
  GlassDialog,
  GlassDialogContent,
  GlassDialogTitle,
  GlassDropdownMenu,
  GlassDropdownMenuContent,
  GlassDropdownMenuItem,
  GlassDropdownMenuTrigger,
  GlassExpandButton,
  GlassInput,
  GlassLens,
  GlassMenu,
  GlassMenuContent,
  GlassMenuItem,
  GlassMenuTrigger,
  GlassPopover,
  GlassPopoverContent,
  GlassPopoverTrigger,
  GlassSearch,
  GlassSelect,
  GlassSlideToConfirm,
  GlassSlider,
  GlassSwitch,
  GlassTabBar,
  GlassTabs,
} from '../../src/components/liquid-glass';
import { Card } from '../../src/components/composites/Card/Card';
import { Modal } from '../../src/components/composites/Modal/Modal';
import { SegmentedControl } from '../../src/components/composites/SegmentedControl/SegmentedControl';
import { Tabs } from '../../src/components/composites/Tabs/Tabs';
import { Badge } from '../../src/components/primitives/Badge/Badge';
import { Checkbox } from '../../src/components/primitives/Checkbox/Checkbox';
import { Chip } from '../../src/components/primitives/Chip/Chip';
import { Input } from '../../src/components/primitives/Input/Input';
import { Select } from '../../src/components/primitives/Select/Select';
import { Slider } from '../../src/components/primitives/Slider/Slider';
import { Switch } from '../../src/components/primitives/Switch/Switch';
import { LiquidGlassProvider } from '../../src/providers/LiquidGlassContext';
import { ThemeProvider } from '../../src/providers/ThemeProvider';

vi.mock('../../src/components/liquid-glass/controls/glass/runtime', () => ({
  getGlassRuntime: () =>
    Promise.resolve({
      createView: () => ({
        dispose: () => {},
        invalidate: () => {},
        stats: () => ({ renders: 0, ms: 0 }),
      }),
    }),
}));

class NoopObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}

const originalResizeObserver = globalThis.ResizeObserver;
const originalIntersectionObserver = globalThis.IntersectionObserver;
const originalMatchMedia = window.matchMedia;
const originalGetContext = HTMLCanvasElement.prototype.getContext;

beforeAll(() => {
  if (typeof globalThis.ResizeObserver === 'undefined') {
    globalThis.ResizeObserver = NoopObserver as unknown as typeof ResizeObserver;
  }
  if (typeof globalThis.IntersectionObserver === 'undefined') {
    globalThis.IntersectionObserver = NoopObserver as unknown as typeof IntersectionObserver;
  }
  if (typeof window.matchMedia !== 'function') {
    const mql = (query: string) =>
      ({
        matches: false,
        media: query,
        onchange: null,
        addListener: () => {},
        removeListener: () => {},
        addEventListener: () => {},
        removeEventListener: () => {},
        dispatchEvent: () => false,
      }) as MediaQueryList;
    window.matchMedia = mql;
    globalThis.matchMedia = mql;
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

beforeEach(() => {
  vi.restoreAllMocks();
  vi.spyOn(glassEngine, 'getGlassEngine').mockReturnValue(null);
});

afterEach(() => {
  cleanup();
  document.documentElement.removeAttribute('data-webgl');
  document.documentElement.removeAttribute('data-reduced-motion');
});

afterAll(() => {
  globalThis.ResizeObserver = originalResizeObserver;
  globalThis.IntersectionObserver = originalIntersectionObserver;
  window.matchMedia = originalMatchMedia;
  globalThis.matchMedia = originalMatchMedia;
  HTMLCanvasElement.prototype.getContext = originalGetContext;
});

const CAPSULE_OPTIONS = [
  { value: 'asil', label: 'Asıl' },
  { value: 'yedek', label: 'Yedek' },
  { value: 'misafir', label: 'Misafir' },
] as const;

function AllGlassComponentsSuite() {
  return (
    <div>
      <GlassTabs aria-label="Kayıt Tipi" value="asil" onValueChange={() => {}} options={CAPSULE_OPTIONS} />
      <div role="radiogroup" aria-label="Bağımsız Mercek"><GlassLens value="asil" /></div>
      <GlassTabs aria-label="Mod" appearance="glass" activeTone="violet" value="yedek" onValueChange={() => {}} options={CAPSULE_OPTIONS} />
      <SegmentedControl value="asil" onChange={() => {}} options={[...CAPSULE_OPTIONS]} />
      <Tabs activeId="asil" onChange={() => {}} variant="pill" items={[{ id: 'asil', label: 'Asıl' }, { id: 'yedek', label: 'Yedek' }]} />
      <GlassSwitch checked aria-label="Cam Anahtar" onChange={() => {}} />
      <Switch value={true} onChange={() => {}} aria-label="Standart Anahtar" />
      <GlassSlider value={40} onChange={() => {}} showValue={false} aria-label="Cam Kaydırıcı" />
      <Slider value={40} onChange={() => {}} showValue={false} aria-label="Standart Kaydırıcı" />
      <GlassCheckbox checked aria-label="Cam Onay" onChange={() => {}} />
      <Checkbox value={true} onChange={() => {}} aria-label="Standart Onay" />
      <GlassButton>Kaydet</GlassButton>
      <GlassButton asChild><a href="#docs">Belgeler</a></GlassButton>
      <GlassExpandButton label="Geri Dön" tone="glass" />
      <GlassButtonGroup aria-label="Araçlar"><GlassButtonGroupItem>Arşiv</GlassButtonGroupItem></GlassButtonGroup>
      <GlassActionButton icon={<span>+</span>}>Gönder</GlassActionButton>
      <GlassCard data-testid="g-card">Cam Kart</GlassCard>
      <Card variant="liquid">Standart Kart</Card>
      <GlassBadge size="md">Yeni</GlassBadge>
      <Badge marquee> Akış </Badge>
      <Chip variant="glass">Filtre</Chip>
      <GlassInput aria-label="Cam Girdi" defaultValue="test" />
      <Input label="Girdi" variant="glass" />
      <Select label="Seçim" value="a" onChange={() => {}} options={[{ value: 'a', label: 'A' }]} />
      <GlassSearch
        label="Genel Arama"
        placeholder="Ara..."
        layers={[{ value: 'all', label: 'Tümü', icon: <span>*</span>, items: [{ value: '1', label: 'Kasa' }] }]}
      />
      <GlassSelect label="Hesap" options={[{ value: 'kasa', label: 'Ana Kasa' }]} />
      <GlassPopover><GlassPopoverTrigger>Filtreler</GlassPopoverTrigger><GlassPopoverContent>İçerik</GlassPopoverContent></GlassPopover>
      <GlassDropdownMenu><GlassDropdownMenuTrigger>Menü</GlassDropdownMenuTrigger><GlassDropdownMenuContent><GlassDropdownMenuItem>Sil</GlassDropdownMenuItem></GlassDropdownMenuContent></GlassDropdownMenu>
      <GlassMenu><GlassMenuTrigger>İşlem</GlassMenuTrigger><GlassMenuContent><GlassMenuItem>Düzenle</GlassMenuItem></GlassMenuContent></GlassMenu>
      <GlassTabBar aria-label="Alt Menü" value="home" items={[{ value: 'home', label: 'Ana Sayfa', icon: <span>H</span> }]} />
      <GlassAccordion variant="tiles"><GlassAccordionItem value="a"><GlassAccordionTrigger>Başlık</GlassAccordionTrigger><GlassAccordionContent>Detay</GlassAccordionContent></GlassAccordionItem></GlassAccordion>
      <GlassSlideToConfirm onConfirm={() => {}}>Onayla</GlassSlideToConfirm>
      <GlassDialog open modal={false}><GlassDialogContent inline><GlassDialogTitle>Cam Pencere</GlassDialogTitle></GlassDialogContent></GlassDialog>
      <Modal open onClose={() => {}} variant="glass" title="Standart Pencere">İçerik</Modal>
    </div>
  );
}

describe('Library-wide Performance Mode vs Quality Mode Glass Parity', () => {
  it('emits 0 [data-glass-host], 0 <canvas>, and flat high-contrast capsules across ALL glass components in Performance Mode', () => {
    const { container } = render(
      <LiquidGlassProvider active={false}>
        <AllGlassComponentsSuite />
      </LiquidGlassProvider>,
    );

    expect(document.querySelectorAll('[data-glass-host]')).toHaveLength(0);
    expect(document.querySelectorAll('canvas')).toHaveLength(0);
    expect(container.querySelectorAll('[data-glass-off]').length).toBeGreaterThanOrEqual(15);

    // GlassTabs (Asıl | Yedek | Misafir) has zero backdrop-blur, zero 3D lens canvas, and high-contrast active pill
    const radiogroups = screen.getAllByRole('radiogroup');
    expect(radiogroups[0]).toHaveAttribute('data-glass-off', '');
    expect(radiogroups[0].className).not.toContain('backdrop-blur');
    expect(radiogroups[1].className).not.toContain('backdrop-blur');

    const highlights = container.querySelectorAll<HTMLElement>('[data-glass-highlight]');
    expect(highlights[0]?.className).toContain('bg-white');
    expect(highlights[0]?.className).toContain('dark:bg-neutral-700');
    expect(highlights[1]?.className).toContain('bg-[#5B46E8]');

    const asilRadio = screen.getAllByRole('radio', { name: 'Asıl' })[0];
    expect(asilRadio.className).toContain('!text-neutral-900');
    expect(asilRadio.className).toContain('dark:!text-white');

    // GlassButton, GlassExpandButton, GlassCard & GlassTabBar strip backdrop-blur & 3D drop shadows
    const saveBtn = screen.getByRole('button', { name: 'Kaydet' });
    expect(saveBtn.className).not.toContain('backdrop-blur');
    expect(saveBtn.className).not.toContain('shadow-sm');
    expect(saveBtn.className).toContain('dark:bg-neutral-800');

    const card = screen.getByTestId('g-card');
    expect(card).toHaveAttribute('data-glass-off', '');
    expect(card.className).not.toContain('backdrop-blur');
    expect(card.querySelector('span[style*="box-shadow"]')).toBeNull();

    const tabBar = screen.getByRole('tablist', { name: 'Alt Menü' });
    expect(tabBar).toHaveAttribute('data-glass-off', '');
    expect(tabBar.className).not.toContain('backdrop-blur');
  });

  it('preserves 100% of Quality Mode [data-glass-host], <canvas> lenses, and glass surfaces & toggles cleanly live', async () => {
    const ui = (active: boolean) => (
      <LiquidGlassProvider active={active}>
        <GlassTabs aria-label="Kayıt Tipi" appearance="glass" value="asil" onValueChange={() => {}} options={CAPSULE_OPTIONS} />
        <GlassSwitch checked aria-label="Anahtar" onChange={() => {}} />
        <GlassSlider value={50} onChange={() => {}} showValue={false} aria-label="Kaydırıcı" />
        <GlassCheckbox checked aria-label="Onay" onChange={() => {}} />
        <GlassButton>Kalite CTA</GlassButton>
        <GlassExpandButton label="Genişlet" tone="glass" />
        <GlassCard data-testid="q-card">Kart</GlassCard>
        <GlassBadge>Yeni</GlassBadge>
        <GlassInput aria-label="Alan" defaultValue="x" />
        <GlassSelect label="Hesap" options={[{ value: 'kasa', label: 'Ana Kasa' }]} />
        <GlassTabBar aria-label="Alt Bar" value="a" items={[{ value: 'a', label: 'A', icon: <span>A</span> }]} />
      </LiquidGlassProvider>
    );

    const { container, rerender } = await act(async () => render(ui(true)));

    expect(container.querySelectorAll('[data-glass-off]')).toHaveLength(0);
    expect(container.querySelectorAll('[data-glass-host]').length).toBeGreaterThanOrEqual(8);
    expect(container.querySelectorAll('canvas').length).toBeGreaterThanOrEqual(11);
    expect(screen.getByRole('radiogroup', { name: 'Kayıt Tipi' }).className).toContain('backdrop-blur-md');
    expect(screen.getByRole('button', { name: 'Kalite CTA' }).className).toContain('backdrop-blur-md');
    expect(screen.getByTestId('q-card').className).toContain('backdrop-blur-(--glass-card-blur)');

    // Live toggle Quality -> Performance -> Quality
    await act(async () => rerender(ui(false)));
    expect(container.querySelectorAll('[data-glass-host]')).toHaveLength(0);
    expect(container.querySelectorAll('canvas')).toHaveLength(0);

    await act(async () => rerender(ui(true)));
    expect(container.querySelectorAll('[data-glass-off]')).toHaveLength(0);
    expect(container.querySelectorAll('[data-glass-host]').length).toBeGreaterThanOrEqual(8);
    expect(container.querySelectorAll('canvas').length).toBeGreaterThanOrEqual(11);
  });

  it('enforces global CSS zero-blur and flat thumb rules across .uxu-* and OSGL in Performance Mode while keeping Quality Mode CSS intact', async () => {
    const perfCss = readFileSync(resolve(process.cwd(), 'src/styles/uxu/performance-mode.css'), 'utf8');
    const tokensEntry = readFileSync(resolve(process.cwd(), 'src/styles/uxu-tokens.css'), 'utf8');
    const inputCss = readFileSync(resolve(process.cwd(), 'src/styles/uxu/primitive-input-core.css'), 'utf8');

    expect(tokensEntry).toContain('@import "./uxu/performance-mode.css";');
    expect(inputCss).toMatch(/\.uxu-input-box--glass\s*\{[\s\S]*?backdrop-filter:\s*blur\(var\(--uxu-glass-blur\)\);/);
    expect(perfCss).toContain('--uxu-glass-blur: 0px;');
    expect(perfCss).toContain('--uxu-specular-inset: 0 0 0 transparent;');
    expect(perfCss).toContain('--uxu-segmented-active-shadow: none;');

    for (const sel of [
      '.uxu-input-box--glass',
      '.uxu-select-popover',
      '.uxu-modal',
      '.uxu-modal-backdrop',
      '.uxu-drawer',
      '.uxu-card--glass',
      '.uxu-segmented__thumb',
      '.uxu-tabs--pill',
      '.uxu-btn--glass',
      '.uxu-badge--glass',
      '.uxu-chip--glass',
      '.uxu-popover',
      '.uxu-tooltip',
      '.uxu-dash-header',
      "[data-osgl-root='true']",
    ]) {
      expect(perfCss).toContain(sel);
    }

    await act(async () =>
      render(
        <ThemeProvider initialPreferences={{ webglEnabled: false, reducedMotion: false }}>
          <Input label="Ara" variant="glass" />
        </ThemeProvider>,
      ),
    );
    expect(document.documentElement.getAttribute('data-webgl')).toBe('false');
  });
});
