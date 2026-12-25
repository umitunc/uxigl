// @vitest-environment jsdom
import React from 'react';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, render } from '@testing-library/react';
import { GlassLayer } from '../../src/components/liquid-glass/glass-layer';
import * as engineModule from '../../src/components/liquid-glass/engine';
import type { GlassEngine, GlassView } from '../../src/components/liquid-glass/engine';
import { drawDom } from '../../src/components/liquid-glass/dom-snapshot';
import {
  FADE_SAFETY_REPAINT_MS,
  INITIAL_MOUNT_FRAME_BUDGET_MS,
  beginGlassFrame,
  endGlassFrame,
  inspectSurfaceOf,
  viewportPriorityOf,
  withGlassFrameCache,
} from '../../src/components/liquid-glass/glass-frame-cache';
import { LiquidGlassProvider } from '../../src/providers/LiquidGlassContext';

class MockIntersectionObserver {
  private cb: IntersectionObserverCallback;
  root = null; rootMargin = ''; thresholds: number[] = [];
  constructor(cb: IntersectionObserverCallback) { this.cb = cb; }
  observe(target: Element) { this.cb([{ isIntersecting: true, target } as IntersectionObserverEntry], this as unknown as IntersectionObserver); }
  unobserve() {}
  disconnect() {}
  takeRecords(): IntersectionObserverEntry[] { return []; }
}

class MockResizeObserver { observe() {} unobserve() {} disconnect() {} }

function createFake2dContext(canvas: HTMLCanvasElement): CanvasRenderingContext2D {
  const noop = vi.fn();
  return {
    canvas,
    save: noop, restore: noop, translate: noop, scale: noop, setTransform: noop,
    getTransform: vi.fn(() => ({ a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 })),
    clearRect: noop, fillRect: noop, beginPath: noop, roundRect: noop, rect: noop,
    clip: noop, fill: noop, stroke: noop, drawImage: noop, setLineDash: noop,
    moveTo: noop, lineTo: noop, fillText: noop,
    measureText: vi.fn(() => ({ width: 10, fontBoundingBoxAscent: 8, fontBoundingBoxDescent: 2 })),
    fillStyle: '', strokeStyle: '', lineWidth: 1, globalAlpha: 1, font: '',
    direction: 'ltr', textAlign: 'left', textBaseline: 'alphabetic', filter: 'none',
  } as unknown as CanvasRenderingContext2D;
}

const originalIO = globalThis.IntersectionObserver;
const originalRO = globalThis.ResizeObserver;
const originalGetContext = HTMLCanvasElement.prototype.getContext;
const originalMatchMedia = window.matchMedia;
const originalGetClientRects = Range.prototype.getClientRects;

beforeAll(() => {
  globalThis.IntersectionObserver = MockIntersectionObserver as unknown as typeof IntersectionObserver;
  globalThis.ResizeObserver = MockResizeObserver as unknown as typeof ResizeObserver;
  HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, kind: string) {
    if (kind === '2d') return createFake2dContext(this);
    if (kind === 'webgl2') return {} as WebGL2RenderingContext;
    return null;
  } as typeof HTMLCanvasElement.prototype.getContext;
  if (!Range.prototype.getClientRects) {
    Range.prototype.getClientRects = () => [] as unknown as DOMRectList;
  }
});

beforeEach(() => {
  window.matchMedia = vi.fn().mockReturnValue({
    matches: false, media: '', onchange: null,
    addEventListener: vi.fn(), removeEventListener: vi.fn(),
    addListener: vi.fn(), removeListener: vi.fn(), dispatchEvent: vi.fn(),
  } as unknown as MediaQueryList);
});

afterEach(() => {
  cleanup();
  endGlassFrame();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

afterAll(() => {
  globalThis.IntersectionObserver = originalIO;
  globalThis.ResizeObserver = originalRO;
  HTMLCanvasElement.prototype.getContext = originalGetContext;
  window.matchMedia = originalMatchMedia;
  Range.prototype.getClientRects = originalGetClientRects;
});

function createMockEngine() {
  const views: GlassView[] = [];
  const wake = vi.fn();
  const mockEngine: GlassEngine = {
    add: vi.fn((view: GlassView) => void views.push(view)),
    remove: vi.fn((view: GlassView) => { const idx = views.indexOf(view); if (idx >= 0) views.splice(idx, 1); }),
    wake, drive: vi.fn(() => () => {}), light: vi.fn(), lit: vi.fn(() => false),
    resolveColor: vi.fn((css: string): [number, number, number, number] => (css.includes('255') || css === 'white' ? [1, 1, 1, 1] : [0.1, 0.1, 0.1, 1])),
  };
  return { mockEngine, views, wake };
}

async function renderWithAct(ui: React.ReactElement) {
  let view!: ReturnType<typeof render>;
  await act(async () => { view = render(ui); await Promise.resolve(); });
  return view;
}

describe('GlassLayer fade-in dark repaint & bulk mount optimization (#448)', () => {
  it('marks host stale and repaints on ancestor animationend/transitionend, ignores canvas & siblings, and cleans up', async () => {
    const { mockEngine, views, wake } = createMockEngine();
    vi.spyOn(engineModule, 'getGlassEngine').mockReturnValue(mockEngine);
    const removeSpy = vi.spyOn(document, 'removeEventListener');

    const { container, unmount } = await renderWithAct(
      <LiquidGlassProvider active>
        <div data-testid="modal" className="uxu-modal" style={{ backgroundColor: 'rgb(255, 255, 255)' }}>
          <button data-glass-host="" type="button" style={{ width: 120, height: 40 }}>
            <GlassLayer material="clear" />
            Save
          </button>
        </div>
        <div data-testid="unrelated" />
      </LiquidGlassProvider>,
    );

    expect(views.length).toBe(1);
    const view = views[0];
    const modal = container.querySelector('[data-testid="modal"]') as HTMLElement;
    const unrelated = container.querySelector('[data-testid="unrelated"]') as HTMLElement;

    view.dirty = false;
    view.repaint = false;
    wake.mockClear();

    unrelated.dispatchEvent(new Event('transitionend', { bubbles: true }));
    view.canvas.dispatchEvent(new Event('transitionend', { bubbles: true }));
    expect(view.dirty).toBe(false);
    expect(view.repaint).toBe(false);
    expect(wake).not.toHaveBeenCalled();

    modal.dispatchEvent(new Event('animationend', { bubbles: true }));
    expect(view.dirty).toBe(true);
    expect(view.repaint).toBe(true);
    expect(wake).toHaveBeenCalledTimes(1);

    view.dirty = false;
    view.repaint = false;
    wake.mockClear();
    modal.dispatchEvent(new Event('transitionend', { bubbles: true }));
    expect(view.dirty).toBe(true);
    expect(view.repaint).toBe(true);
    expect(wake).toHaveBeenCalledTimes(1);

    unmount();
    expect(removeSpy).toHaveBeenCalledWith('animationend', expect.any(Function), { capture: true });
    expect(removeSpy).toHaveBeenCalledWith('transitionend', expect.any(Function), { capture: true });
  });

  it('arms at most one fallback safety repaint when an ancestor has opacity < 0.99 and cancels it if animationend arrives early', async () => {
    vi.useFakeTimers();
    const { mockEngine, views, wake } = createMockEngine();
    vi.spyOn(engineModule, 'getGlassEngine').mockReturnValue(mockEngine);

    const { container, unmount } = await renderWithAct(
      <LiquidGlassProvider active>
        <div data-testid="fading-modal" style={{ backgroundColor: 'rgb(255, 255, 255)', opacity: 0.2 }}>
          <button data-glass-host="" type="button">
            <GlassLayer material="clear" />
            Confirm
          </button>
        </div>
      </LiquidGlassProvider>,
    );

    const host = container.querySelector('[data-glass-host]') as HTMLElement;
    Object.defineProperty(host, 'offsetWidth', { value: 120, configurable: true });
    Object.defineProperty(host, 'offsetHeight', { value: 40, configurable: true });

    const view = views[0];
    view.dirty = false;
    view.repaint = false;
    wake.mockClear();

    expect(view.lens(true)).toBeTruthy();
    vi.advanceTimersByTime(FADE_SAFETY_REPAINT_MS - 10);
    expect(view.repaint).toBe(false);

    vi.advanceTimersByTime(20);
    expect(view.dirty).toBe(true);
    expect(view.repaint).toBe(true);
    expect(wake).toHaveBeenCalledTimes(1);

    // Must never loop on subsequent translucent reads
    view.dirty = false;
    view.repaint = false;
    wake.mockClear();
    view.lens(true);
    vi.advanceTimersByTime(FADE_SAFETY_REPAINT_MS * 2);
    expect(view.repaint).toBe(false);
    expect(wake).not.toHaveBeenCalled();

    // Early animationend cancels the fallback timer (no duplicate repaint)
    unmount();
    const early = await renderWithAct(
      <LiquidGlassProvider active>
        <div data-testid="early-modal" style={{ backgroundColor: 'rgb(255, 255, 255)', opacity: 0.1 }}>
          <button data-glass-host="" type="button"><GlassLayer material="clear" />OK</button>
        </div>
      </LiquidGlassProvider>,
    );
    const earlyHost = early.container.querySelector('[data-glass-host]') as HTMLElement;
    const earlyModal = early.container.querySelector('[data-testid="early-modal"]') as HTMLElement;
    Object.defineProperty(earlyHost, 'offsetWidth', { value: 100, configurable: true });
    Object.defineProperty(earlyHost, 'offsetHeight', { value: 36, configurable: true });
    const earlyView = views[0];
    earlyView.dirty = false; earlyView.repaint = false; wake.mockClear();

    earlyView.lens(true);
    vi.advanceTimersByTime(220);
    earlyModal.dispatchEvent(new Event('animationend', { bubbles: true }));
    expect(earlyView.repaint).toBe(true);
    expect(wake).toHaveBeenCalledTimes(1);

    earlyView.dirty = false; earlyView.repaint = false; wake.mockClear();
    vi.advanceTimersByTime(FADE_SAFETY_REPAINT_MS);
    expect(earlyView.repaint).toBe(false);
    expect(wake).not.toHaveBeenCalled();
  });

  it('reduces getComputedStyle and getBoundingClientRect calls by >90% across 60 simultaneous hosts', () => {
    const wrapper = document.createElement('div');
    wrapper.style.backgroundColor = 'rgb(255, 255, 255)';
    for (let i = 0; i < 12; i++) {
      const card = document.createElement('div');
      card.style.backgroundColor = 'rgb(245, 245, 247)';
      card.textContent = `Card ${i}`;
      wrapper.appendChild(card);
    }
    const toolbar = document.createElement('div');
    const hosts: HTMLElement[] = [];
    for (let i = 0; i < 60; i++) {
      const btn = document.createElement('button');
      btn.setAttribute('data-glass-host', '');
      toolbar.appendChild(btn);
      hosts.push(btn);
    }
    wrapper.appendChild(toolbar);
    document.body.appendChild(wrapper);

    const rectSpy = vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 800, 600));
    const styleSpy = vi.spyOn(window, 'getComputedStyle');
    const ctx = createFake2dContext(document.createElement('canvas'));

    styleSpy.mockClear();
    rectSpy.mockClear();
    for (const host of hosts) {
      beginGlassFrame();
      inspectSurfaceOf(host.parentElement);
      drawDom(ctx, wrapper, { origin: { left: 0, top: 0 }, region: { left: 0, top: 0, right: 200, bottom: 200 }, skip: (el) => el === host });
      endGlassFrame();
    }
    const uncachedStyleCalls = styleSpy.mock.calls.length;
    const uncachedRectCalls = rectSpy.mock.calls.length;

    styleSpy.mockClear();
    rectSpy.mockClear();
    withGlassFrameCache(() => {
      for (const host of hosts) {
        inspectSurfaceOf(host.parentElement);
        drawDom(ctx, wrapper, { origin: { left: 0, top: 0 }, region: { left: 0, top: 0, right: 200, bottom: 200 }, skip: (el) => el === host });
      }
    });
    const cachedStyleCalls = styleSpy.mock.calls.length;
    const cachedRectCalls = rectSpy.mock.calls.length;
    wrapper.remove();

    expect(uncachedStyleCalls).toBeGreaterThan(500);
    expect(cachedStyleCalls).toBeLessThan(uncachedStyleCalls * 0.1);
    expect(cachedRectCalls).toBeLessThan(uncachedRectCalls * 0.1);
  });

  it('orders in-viewport hosts top-to-bottom ahead of off-viewport hosts and enforces a 6-8ms frame budget', () => {
    expect(INITIAL_MOUNT_FRAME_BUDGET_MS).toBeGreaterThanOrEqual(6);
    expect(INITIAL_MOUNT_FRAME_BUDGET_MS).toBeLessThanOrEqual(8);

    Object.defineProperty(window, 'innerWidth', { value: 1280, configurable: true });
    Object.defineProperty(window, 'innerHeight', { value: 800, configurable: true });

    const topEl = document.createElement('div');
    const midEl = document.createElement('div');
    const belowFoldEl = document.createElement('div');

    vi.spyOn(topEl, 'getBoundingClientRect').mockReturnValue(new DOMRect(20, 40, 100, 40));
    vi.spyOn(midEl, 'getBoundingClientRect').mockReturnValue(new DOMRect(20, 420, 100, 40));
    vi.spyOn(belowFoldEl, 'getBoundingClientRect').mockReturnValue(new DOMRect(20, 1200, 100, 40));

    expect(viewportPriorityOf(topEl)).toBeLessThan(viewportPriorityOf(midEl));
    expect(viewportPriorityOf(midEl)).toBeLessThan(viewportPriorityOf(belowFoldEl));
  });
});
