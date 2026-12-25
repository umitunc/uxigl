// @vitest-environment jsdom
import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { Tooltip } from '../../src/components/primitives/Tooltip';
import { computeTooltipPosition } from '../../src/components/primitives/Tooltip/tooltipPosition';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('Tooltip Portal, Viewport Flip/Clamping & Theme Scope', () => {
  it('1) renders bubble via React Portal into document.body, never inside overflow-x: auto containers', () => {
    render(
      <div data-testid="table-scroll" style={{ overflowX: 'auto', width: 320 }}>
        <Tooltip content="Fatura Detayı">
          <button type="button">İşlem</button>
        </Tooltip>
      </div>
    );

    const scrollBox = screen.getByTestId('table-scroll');
    const triggerWrapper = screen.getByRole('button').closest('.uxu-tooltip-wrapper') as HTMLElement;
    fireEvent.mouseEnter(triggerWrapper);

    const tooltip = screen.getByRole('tooltip');
    expect(tooltip.parentElement).toBe(document.body);
    expect(scrollBox.contains(tooltip)).toBe(false);
    expect(tooltip.style.position).toBe('fixed');
    expect(tooltip.classList.contains('uxu-tooltip--portaled')).toBe(true);
  });

  it('2) clamps horizontally near the right edge for placement="top" (left + width <= viewportWidth - 8)', () => {
    const pos = computeTooltipPosition({
      triggerRect: { left: 970, top: 200, right: 1010, bottom: 232, width: 40, height: 32 },
      tooltipRect: { width: 180, height: 32 },
      preferredPlacement: 'top',
      viewport: { width: 1024, height: 768 },
      offset: 9,
      viewportPadding: 8,
    });

    expect(pos.side).toBe('top');
    expect(pos.left + 180).toBeLessThanOrEqual(1024 - 8);
    expect(pos.left).toBe(836);
    expect(pos.arrowOffset).toBeGreaterThan(100);
  });

  it('3) clamps horizontally near the left edge (left >= 8)', () => {
    const pos = computeTooltipPosition({
      triggerRect: { left: 4, top: 200, right: 28, bottom: 232, width: 24, height: 32 },
      tooltipRect: { width: 160, height: 32 },
      preferredPlacement: 'top',
      viewport: { width: 1024, height: 768 },
      offset: 9,
      viewportPadding: 8,
    });

    expect(pos.side).toBe('top');
    expect(pos.left).toBe(8);
    expect(pos.arrowOffset).toBeGreaterThanOrEqual(10);
  });

  it('4) flips top -> bottom near top edge and bottom -> top near bottom edge', () => {
    const topFlip = computeTooltipPosition({
      triggerRect: { left: 400, top: 10, right: 480, bottom: 42, width: 80, height: 32 },
      tooltipRect: { width: 120, height: 36 },
      preferredPlacement: 'top',
      viewport: { width: 1024, height: 768 },
    });
    expect(topFlip.side).toBe('bottom');
    expect(topFlip.placement).toBe('bottom');
    expect(topFlip.top).toBe(51);

    const bottomFlip = computeTooltipPosition({
      triggerRect: { left: 400, top: 730, right: 480, bottom: 760, width: 80, height: 30 },
      tooltipRect: { width: 120, height: 36 },
      preferredPlacement: 'bottom',
      viewport: { width: 1024, height: 768 },
    });
    expect(bottomFlip.side).toBe('top');
    expect(bottomFlip.placement).toBe('top');
    expect(bottomFlip.top).toBe(685);
  });

  it('5) flips right -> left near right edge and left -> right near left edge', () => {
    const rightFlip = computeTooltipPosition({
      triggerRect: { left: 960, top: 300, right: 1010, bottom: 332, width: 50, height: 32 },
      tooltipRect: { width: 140, height: 32 },
      preferredPlacement: 'right',
      viewport: { width: 1024, height: 768 },
    });
    expect(rightFlip.side).toBe('left');
    expect(rightFlip.placement).toBe('left');
    expect(rightFlip.left + 140).toBeLessThanOrEqual(1024 - 8);

    const leftFlip = computeTooltipPosition({
      triggerRect: { left: 10, top: 300, right: 50, bottom: 332, width: 40, height: 32 },
      tooltipRect: { width: 140, height: 32 },
      preferredPlacement: 'left',
      viewport: { width: 1024, height: 768 },
    });
    expect(leftFlip.side).toBe('right');
    expect(leftFlip.placement).toBe('right');
    expect(leftFlip.left).toBe(59);
  });

  it('6) preserves role="tooltip", aria-describedby, hover/focus/blur, and Escape accessibility', () => {
    render(
      <Tooltip content="Düzenle" placement="top">
        <button type="button">Satır</button>
      </Tooltip>
    );

    const wrapper = screen.getByRole('button').closest('.uxu-tooltip-wrapper') as HTMLElement;
    const trigger = screen.getByRole('button').closest('.uxu-tooltip-trigger') as HTMLElement;

    fireEvent.focus(wrapper);
    const tooltip = screen.getByRole('tooltip');
    expect(trigger.getAttribute('aria-describedby')).toBe(tooltip.id);
    expect(tooltip.classList.contains('uxu-tooltip--interactive')).toBe(false);

    fireEvent.keyDown(wrapper, { key: 'Escape' });
    expect(screen.queryByRole('tooltip')).toBeNull();
    expect(trigger.getAttribute('aria-describedby')).toBeNull();

    fireEvent.mouseEnter(wrapper);
    expect(screen.getByRole('tooltip')).toBeTruthy();
    fireEvent.blur(wrapper);
    expect(screen.queryByRole('tooltip')).toBeNull();
  });

  it('7) repositions on scroll/resize, closes if trigger scrolls out of view, and cleans up listeners on unmount', () => {
    Object.defineProperty(window, 'innerWidth', { value: 1024, configurable: true });
    Object.defineProperty(window, 'innerHeight', { value: 768, configurable: true });
    const removeSpy = vi.spyOn(window, 'removeEventListener');

    let triggerRect = new DOMRect(400, 200, 60, 32);
    const { unmount } = render(
      <Tooltip content="Kaydırılan İpucu" placement="top" defaultOpen>
        <button type="button">Aksiyon</button>
      </Tooltip>
    );

    const trigger = screen.getByRole('button').closest('.uxu-tooltip-trigger') as HTMLElement;
    const tooltip = screen.getByRole('tooltip');
    vi.spyOn(trigger, 'getBoundingClientRect').mockImplementation(() => triggerRect);
    vi.spyOn(tooltip, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 140, 32));

    fireEvent.resize(window);
    expect(tooltip.style.left).toBe('360px');

    // Move trigger near right edge and trigger capture scroll
    triggerRect = new DOMRect(960, 200, 50, 32);
    fireEvent.scroll(window);
    expect(tooltip.style.left).toBe('876px');

    // Scroll trigger completely out of viewport -> closes cleanly
    triggerRect = new DOMRect(400, -80, 60, 32);
    fireEvent.scroll(window);
    expect(screen.queryByRole('tooltip')).toBeNull();

    unmount();
    expect(removeSpy).toHaveBeenCalledWith('resize', expect.any(Function));
    expect(removeSpy).toHaveBeenCalledWith('scroll', expect.any(Function), { capture: true });
  });

  it('8) preserves scoped Dark/Light data-theme and .dark class on the portaled tooltip', () => {
    render(
      <div data-theme="dark" className="dark">
        <Tooltip content="Koyu Tema İpucu" defaultOpen>
          <button type="button">Tema</button>
        </Tooltip>
      </div>
    );

    const tooltip = screen.getByRole('tooltip');
    expect(tooltip.parentElement).toBe(document.body);
    expect(tooltip.getAttribute('data-theme')).toBe('dark');
    expect(tooltip.classList.contains('dark')).toBe(true);
  });
});
