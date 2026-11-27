// @vitest-environment jsdom
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import React from 'react';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import {
  ThemeProvider,
  ToastProvider,
  OSWorkspaceShell,
  computeSnapBounds,
  computeWindowMagneticSnap,
  detectEdgeSnapZone,
  saveOSGLState,
  loadOSGLState,
  CURRENT_ICON_ORDER_VERSION,
  CURRENT_WINDOW_MAX_VERSION,
  type OSWorkspaceApp,
} from '../../src';

const APPS: OSWorkspaceApp[] = [
  {
    id: 'expenses',
    label: 'Gider İşlemleri',
    shortLabel: 'Giderler',
    googleIcon: 'receipt_long',
    category: 'FİNANS YÖNETİMİ',
    gradient: 'linear-gradient(135deg, #0ea5e9, #2563eb)',
  },
  {
    id: 'sales-contracts',
    label: 'Satış Sözleşmeleri',
    shortLabel: 'Satışlar',
    googleIcon: 'shopping_bag',
    category: 'FİNANS YÖNETİMİ',
    gradient: 'linear-gradient(135deg, #10b981, #059669)',
  },
];

describe('OSGL Left/Right Window Edge-Snap, Hysteresis & DOM Sync', () => {
  beforeEach(() => {
    localStorage.clear();
    Object.defineProperty(window, 'innerWidth', { writable: true, configurable: true, value: 1920 });
    Object.defineProperty(window, 'innerHeight', { writable: true, configurable: true, value: 953 });
  });

  afterEach(() => {
    cleanup();
    localStorage.clear();
  });

  it('1. Edge-snap trigger (32px) + release recoil hysteresis (56px) keeps left-half locked during mouse release', () => {
    expect(detectEdgeSnapZone(24, 340, 1920, 953)).toBe('left-half');
    expect(detectEdgeSnapZone(1896, 340, 1920, 953)).toBe('right-half');

    // Without activeZone, x=46 is outside the 32px entry zone
    expect(detectEdgeSnapZone(46, 340, 1920, 953, null)).toBeNull();

    // With activeZone='left-half', natural mouse recoil to x=46 on release stays 'left-half'!
    expect(detectEdgeSnapZone(46, 340, 1920, 953, 'left-half')).toBe('left-half');

    // Pulling intentionally past hysteresis (x=80) exits snap preview cleanly
    expect(detectEdgeSnapZone(80, 340, 1920, 953, 'left-half')).toBeNull();
  });

  it('2. Magnetic sibling snap never pushes a wide window off-screen (x < 0) when right-half Gider İşlemleri is open', () => {
    const rightHalf = computeSnapBounds('right-half', 1920, 953, true); // x=966, y=12, width=942, height=809
    const snap = computeWindowMagneticSnap({
      rawX: 12,
      rawY: 18,
      winW: 1120,
      winH: 700,
      siblings: [rightHalf],
      vw: 1920,
      vh: 953,
      dockVisible: true,
    });

    // Previously leftGapX = 966 - 12 - 1120 = -166 pushed the window off-screen!
    expect(snap.x).toBeGreaterThanOrEqual(12);
    expect(snap.y).toBe(12);
  });

  it('3. Dragging a maximized 2nd window to the left edge next to right-half Gider İşlemleri snaps cleanly to left-half', () => {
    const scope = 'test-split-left-snap';
    const rightHalf = computeSnapBounds('right-half', 1920, 953, true);
    const leftHalf = computeSnapBounds('left-half', 1920, 953, true);

    saveOSGLState(scope, {
      iconOrderVersion: CURRENT_ICON_ORDER_VERSION,
      windowMaxVersion: CURRENT_WINDOW_MAX_VERSION,
      dockVisible: true,
      windows: [
        {
          id: 'win-expenses',
          appId: 'expenses',
          ...rightHalf,
          zIndex: 30,
          minimized: false,
          maximized: false,
          fullscreen: false,
        },
        {
          id: 'win-sales',
          appId: 'sales-contracts',
          x: 320,
          y: 20,
          width: 1120,
          height: 700,
          zIndex: 31,
          minimized: false,
          maximized: true,
          fullscreen: false,
          restoreBounds: { x: 320, y: 20, width: 1120, height: 700 },
        },
      ],
    } as Parameters<typeof saveOSGLState>[1]);

    render(
      <ThemeProvider initialUserScopeKey={scope}>
        <ToastProvider>
          <OSWorkspaceShell
            brandTitle="Muhasebe Portalı"
            storageScopeKey={scope}
            apps={APPS}
            renderWindowContent={(id) => <div>{id}</div>}
          />
        </ToastProvider>
      </ThemeProvider>
    );

    const salesWin = document.querySelector('[data-osgl-window-app="sales-contracts"]') as HTMLDivElement;
    const titlebar = salesWin.querySelector('[data-osgl-window-titlebar="true"]') as HTMLDivElement;
    expect(salesWin).not.toBeNull();
    expect(titlebar).not.toBeNull();

    // Drag maximized window from (700, 62) straight to left edge (10, 340), recoil slightly to (42, 342), and release!
    fireEvent.pointerDown(titlebar, { button: 0, clientX: 700, clientY: 62, pointerId: 1 });
    fireEvent.pointerMove(titlebar, { clientX: 10, clientY: 340, pointerId: 1 });
    expect(document.querySelector('[data-osgl-snap-preview="left-half"]')).not.toBeNull();

    // Minor recoil on mouse release (x=42 <= 56 hysteresis) must NOT lose left-half snap!
    fireEvent.pointerMove(titlebar, { clientX: 42, clientY: 342, pointerId: 1 });
    expect(document.querySelector('[data-osgl-snap-preview="left-half"]')).not.toBeNull();

    fireEvent.pointerUp(titlebar, { clientX: 42, clientY: 342, pointerId: 1 });
    expect(document.querySelector('[data-osgl-snap-preview]')).toBeNull();

    // Verify both persisted state AND real DOM inline style match exact left-half bounds!
    expect(salesWin.style.left).toBe(`${leftHalf.x}px`);
    expect(salesWin.style.top).toBe(`${leftHalf.y}px`);
    expect(salesWin.style.width).toBe(`${leftHalf.width}px`);
    expect(salesWin.style.height).toBe(`${leftHalf.height}px`);

    const saved = loadOSGLState(scope);
    const savedSales = saved?.windows?.find((w) => w.appId === 'sales-contracts');
    expect(savedSales?.maximized).toBe(false);
    expect(savedSales?.x).toBe(leftHalf.x);
    expect(savedSales?.y).toBe(leftHalf.y);
    expect(savedSales?.width).toBe(leftHalf.width);
    expect(savedSales?.height).toBe(leftHalf.height);
    // Exact 12px magnetic gap between left-half and right-half
    expect(rightHalf.x - (leftHalf.x + leftHalf.width)).toBe(12);
  });

  it('4. DOM style desync regression: window already at (12, 12) dragged off-place and re-snapped to left-half resets DOM left/top to 12px', () => {
    const scope = 'test-dom-desync-resnap';
    const leftHalf = computeSnapBounds('left-half', 1920, 953, true); // x=12, y=12

    saveOSGLState(scope, {
      iconOrderVersion: CURRENT_ICON_ORDER_VERSION,
      windowMaxVersion: CURRENT_WINDOW_MAX_VERSION,
      dockVisible: true,
      windows: [
        {
          id: 'win-sales',
          appId: 'sales-contracts',
          ...leftHalf,
          zIndex: 31,
          minimized: false,
          maximized: false,
          fullscreen: false,
        },
      ],
    } as Parameters<typeof saveOSGLState>[1]);

    render(
      <ThemeProvider initialUserScopeKey={scope}>
        <ToastProvider>
          <OSWorkspaceShell
            brandTitle="Muhasebe Portalı"
            storageScopeKey={scope}
            apps={APPS}
            renderWindowContent={(id) => <div>{id}</div>}
          />
        </ToastProvider>
      </ThemeProvider>
    );

    const salesWin = document.querySelector('[data-osgl-window-app="sales-contracts"]') as HTMLDivElement;
    const titlebar = salesWin.querySelector('[data-osgl-window-titlebar="true"]') as HTMLDivElement;
    expect(salesWin.style.left).toBe('12px');
    expect(salesWin.style.top).toBe('12px');

    // Drag window away (mutates DOM left/top via rAF while React state is still x=12, y=12) then snap back to left-half
    fireEvent.pointerDown(titlebar, { button: 0, clientX: 500, clientY: 62, pointerId: 2 });
    fireEvent.pointerMove(titlebar, { clientX: 850, clientY: 320, pointerId: 2 });
    // Simulate rAF flush mutating DOM inline styles directly
    salesWin.style.left = '-393px';
    salesWin.style.top = '288px';

    fireEvent.pointerMove(titlebar, { clientX: 8, clientY: 320, pointerId: 2 });
    expect(document.querySelector('[data-osgl-snap-preview="left-half"]')).not.toBeNull();
    fireEvent.pointerUp(titlebar, { clientX: 8, clientY: 320, pointerId: 2 });

    // Even though React prev.x === 12 and next.x === 12, DOM style MUST be 12px / 12px (never stranded at -393px / 288px)!
    expect(salesWin.style.left).toBe('12px');
    expect(salesWin.style.top).toBe('12px');
    expect(salesWin.style.width).toBe(`${leftHalf.width}px`);
    expect(salesWin.style.height).toBe(`${leftHalf.height}px`);
  });

  it('5. pointercancel restores original DOM position instead of stranding window mid-drag', () => {
    const scope = 'test-pointercancel';
    const leftHalf = computeSnapBounds('left-half', 1920, 953, true);

    saveOSGLState(scope, {
      iconOrderVersion: CURRENT_ICON_ORDER_VERSION,
      windowMaxVersion: CURRENT_WINDOW_MAX_VERSION,
      dockVisible: true,
      windows: [
        {
          id: 'win-sales',
          appId: 'sales-contracts',
          ...leftHalf,
          zIndex: 31,
          minimized: false,
          maximized: false,
          fullscreen: false,
        },
      ],
    } as Parameters<typeof saveOSGLState>[1]);

    render(
      <ThemeProvider initialUserScopeKey={scope}>
        <ToastProvider>
          <OSWorkspaceShell
            brandTitle="Muhasebe Portalı"
            storageScopeKey={scope}
            apps={APPS}
            renderWindowContent={(id) => <div>{id}</div>}
          />
        </ToastProvider>
      </ThemeProvider>
    );

    const salesWin = document.querySelector('[data-osgl-window-app="sales-contracts"]') as HTMLDivElement;
    const titlebar = salesWin.querySelector('[data-osgl-window-titlebar="true"]') as HTMLDivElement;

    fireEvent.pointerDown(titlebar, { button: 0, clientX: 300, clientY: 62, pointerId: 3 });
    fireEvent.pointerMove(titlebar, { clientX: 600, clientY: 280, pointerId: 3 });
    salesWin.style.left = '312px';
    salesWin.style.top = '230px';

    fireEvent.pointerCancel(titlebar, { pointerId: 3 });
    expect(salesWin.style.left).toBe('12px');
    expect(salesWin.style.top).toBe('12px');
  });

  it('6. Global window release & buttons===0 guard: releasing at left screen bezel (outside titlebar) locks left-half snap and stops sliding', () => {
    const scope = 'test-global-bezel-release';
    const leftHalf = computeSnapBounds('left-half', 1920, 953, true);

    saveOSGLState(scope, {
      iconOrderVersion: CURRENT_ICON_ORDER_VERSION,
      windowMaxVersion: CURRENT_WINDOW_MAX_VERSION,
      dockVisible: true,
      windows: [
        {
          id: 'win-sales',
          appId: 'sales-contracts',
          x: 340,
          y: 40,
          width: 1080,
          height: 680,
          zIndex: 31,
          minimized: false,
          maximized: false,
          fullscreen: false,
        },
      ],
    } as Parameters<typeof saveOSGLState>[1]);

    render(
      <ThemeProvider initialUserScopeKey={scope}>
        <ToastProvider>
          <OSWorkspaceShell
            brandTitle="Muhasebe Portalı"
            storageScopeKey={scope}
            apps={APPS}
            renderWindowContent={(id) => <div>{id}</div>}
          />
        </ToastProvider>
      </ThemeProvider>
    );

    const salesWin = document.querySelector('[data-osgl-window-app="sales-contracts"]') as HTMLDivElement;
    const titlebar = salesWin.querySelector('[data-osgl-window-titlebar="true"]') as HTMLDivElement;

    // Drag to left bezel (clientX = 1) -> left-half preview appears
    fireEvent.pointerDown(titlebar, { button: 0, clientX: 520, clientY: 62, pointerId: 4 });
    fireEvent.pointerMove(titlebar, { clientX: 1, clientY: 310, pointerId: 4 });
    expect(document.querySelector('[data-osgl-snap-preview="left-half"]')).not.toBeNull();

    // Release happens at window level (outside titlebar element, e.g. screen bezel)
    fireEvent.mouseUp(window);

    // Must immediately lock into left-half, clear dashed preview, and ignore subsequent hover moves!
    expect(document.querySelector('[data-osgl-snap-preview]')).toBeNull();
    expect(salesWin.style.left).toBe(`${leftHalf.x}px`);
    expect(salesWin.style.top).toBe(`${leftHalf.y}px`);
    expect(salesWin.style.width).toBe(`${leftHalf.width}px`);

    // Moving cursor afterwards without pressing mouse must NOT slide the window!
    fireEvent.pointerMove(titlebar, { clientX: 600, clientY: 420, pointerId: 4 });
    expect(salesWin.style.left).toBe(`${leftHalf.x}px`);
    expect(salesWin.style.top).toBe(`${leftHalf.y}px`);
  });
});
