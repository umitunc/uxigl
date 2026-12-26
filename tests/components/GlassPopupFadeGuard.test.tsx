// @vitest-environment jsdom
import React from 'react';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, render } from '@testing-library/react';
import {
  POPUP_FADE_SAFETY_REPAINT_MS,
  createPopupFadeGuard,
  hasTranslucentAncestor,
} from '../../src/components/liquid-glass/glass-popup-motion';
import { GlassPopover, GlassPopoverContent, GlassPopoverTrigger } from '../../src/components/liquid-glass/glass-popover';
import * as engineModule from '../../src/components/liquid-glass/engine';
import type { GlassEngine, GlassView } from '../../src/components/liquid-glass/engine';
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

const originalIO = globalThis.IntersectionObserver;
const originalRO = globalThis.ResizeObserver;
const originalGetContext = HTMLCanvasElement.prototype.getContext;
const originalMatchMedia = window.matchMedia;

beforeAll(() => {
  globalThis.IntersectionObserver = MockIntersectionObserver as unknown as typeof IntersectionObserver;
  globalThis.ResizeObserver = MockResizeObserver as unknown as typeof ResizeObserver;
  HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, kind: string) {
    if (kind === '2d') return { canvas: this, clearRect: vi.fn() } as unknown as CanvasRenderingContext2D;
    if (kind === 'webgl2') return {} as WebGL2RenderingContext;
    return null;
  } as typeof HTMLCanvasElement.prototype.getContext;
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
  vi.useRealTimers();
  vi.restoreAllMocks();
});

afterAll(() => {
  globalThis.IntersectionObserver = originalIO;
  globalThis.ResizeObserver = originalRO;
  HTMLCanvasElement.prototype.getContext = originalGetContext;
  window.matchMedia = originalMatchMedia;
});

describe('GlassPopupAnchor fade-in repaint guard', () => {
  it('detects translucent ancestors, repaints on ancestor animationend/transitionend, ignores canvas & siblings, and cleans up', () => {
    vi.useFakeTimers();
    const removeSpy = vi.spyOn(document, 'removeEventListener');
    const modal = document.createElement('div');
    modal.style.opacity = '0.25';
    const host = document.createElement('button');
    const canvas = document.createElement('canvas');
    host.appendChild(canvas);
    modal.appendChild(host);
    const sibling = document.createElement('div');
    document.body.append(modal, sibling);

    expect(hasTranslucentAncestor(host)).toBe(true);

    const onRepaint = vi.fn();
    const guard = createPopupFadeGuard(host, canvas, onRepaint);

    // Unrelated sibling & internal canvas transitions must NOT repaint
    sibling.dispatchEvent(new Event('transitionend', { bubbles: true }));
    canvas.dispatchEvent(new Event('transitionend', { bubbles: true }));
    expect(onRepaint).not.toHaveBeenCalled();

    // Arm one-shot safety fallback for opacity < 0.99
    guard.checkAncestors();
    vi.advanceTimersByTime(POPUP_FADE_SAFETY_REPAINT_MS - 10);
    expect(onRepaint).not.toHaveBeenCalled();
    vi.advanceTimersByTime(20);
    expect(onRepaint).toHaveBeenCalledTimes(1);

    // Re-checking while still translucent must NOT arm a second timer (max 1 per mount)
    onRepaint.mockClear();
    guard.checkAncestors();
    vi.advanceTimersByTime(POPUP_FADE_SAFETY_REPAINT_MS * 2);
    expect(onRepaint).not.toHaveBeenCalled();

    // Ancestor animationend & transitionend still repaint on real motion completion
    modal.dispatchEvent(new Event('animationend', { bubbles: true }));
    modal.dispatchEvent(new Event('transitionend', { bubbles: true }));
    expect(onRepaint).toHaveBeenCalledTimes(2);

    guard.dispose();
    expect(removeSpy).toHaveBeenCalledWith('animationend', expect.any(Function), { capture: true });
    expect(removeSpy).toHaveBeenCalledWith('transitionend', expect.any(Function), { capture: true });
    modal.remove();
    sibling.remove();
  });

  it('wires GlassPopoverTrigger inside a fading modal to repaint on ancestor animationend and cancels early fallback', async () => {
    vi.useFakeTimers();
    const views: GlassView[] = [];
    const wake = vi.fn();
    const mockEngine: GlassEngine = {
      add: vi.fn((v: GlassView) => void views.push(v)),
      remove: vi.fn((v: GlassView) => { const idx = views.indexOf(v); if (idx >= 0) views.splice(idx, 1); }),
      wake, drive: vi.fn(() => () => {}), light: vi.fn(), lit: vi.fn(() => false),
      resolveColor: vi.fn(() => [1, 1, 1, 1] as [number, number, number, number]),
    };
    vi.spyOn(engineModule, 'getGlassEngine').mockReturnValue(mockEngine);

    let rendered!: ReturnType<typeof render>;
    await act(async () => {
      rendered = render(
        <LiquidGlassProvider active>
          <div data-testid="fading-shell" style={{ backgroundColor: 'rgb(255, 255, 255)', opacity: 0.15 }}>
            <GlassPopover>
              <GlassPopoverTrigger>Filters</GlassPopoverTrigger>
              <GlassPopoverContent>Body</GlassPopoverContent>
            </GlassPopover>
          </div>
        </LiquidGlassProvider>,
      );
      await Promise.resolve();
    });

    expect(views.length).toBe(1);
    const triggerView = views[0];
    const modal = rendered.container.querySelector('[data-testid="fading-shell"]') as HTMLElement;

    triggerView.dirty = false;
    triggerView.repaint = false;
    wake.mockClear();

    // Simulate initial refresh during fade-in, then early animationend at 220ms
    triggerView.lens(true);
    vi.advanceTimersByTime(220);
    modal.dispatchEvent(new Event('animationend', { bubbles: true }));
    expect(triggerView.dirty).toBe(true);
    expect(triggerView.repaint).toBe(true);
    expect(wake).toHaveBeenCalledTimes(1);

    // Advancing past fallback delay must NOT trigger duplicate repaint
    triggerView.dirty = false;
    triggerView.repaint = false;
    wake.mockClear();
    vi.advanceTimersByTime(POPUP_FADE_SAFETY_REPAINT_MS);
    expect(triggerView.repaint).toBe(false);
    expect(wake).not.toHaveBeenCalled();
  });
});
