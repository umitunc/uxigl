// @vitest-environment jsdom
import React from 'react';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';
import { Dock } from '../../src/features/osgl/Dock';
import { TopMenuBar } from '../../src/features/osgl/TopMenuBar';
import { buildOpenedWindowList } from '../../src/features/osgl/windowStateReducers';
import type { FloatingWindowState, OSWorkspaceApp } from '../../src/features/osgl/types';

class MockResizeObserver { observe() {} unobserve() {} disconnect() {} }
const originalRO = globalThis.ResizeObserver;
const originalMatchMedia = window.matchMedia;

const sampleApps: OSWorkspaceApp[] = [
  { id: 'finance', label: 'Finans', category: 'Genel', googleIcon: 'payments', accentColor: '#2563eb' },
  { id: 'students', label: 'Öğrenciler', category: 'Genel', googleIcon: 'school', accentColor: '#16a34a' },
  { id: 'reports', label: 'Raporlar', category: 'Analiz', googleIcon: 'bar_chart', accentColor: '#7c3aed' },
];

function stubMatchMedia(compactMatches: boolean) {
  window.matchMedia = vi.fn().mockImplementation((query: string) => ({
    matches: query.includes('1120px') ? compactMatches : false,
    media: query,
    onchange: null,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    addListener: vi.fn(),
    removeListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })) as unknown as typeof window.matchMedia;
}

beforeAll(() => {
  if (typeof globalThis.ResizeObserver === 'undefined') {
    globalThis.ResizeObserver = MockResizeObserver as unknown as typeof ResizeObserver;
  }
});

beforeEach(() => {
  stubMatchMedia(false);
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

afterAll(() => {
  globalThis.ResizeObserver = originalRO;
  window.matchMedia = originalMatchMedia;
});

describe('OSGL Dock focus & fullscreen demotion', () => {
  const makeWindow = (overrides: Partial<FloatingWindowState> & Pick<FloatingWindowState, 'id' | 'appId'>): FloatingWindowState => ({
    x: 60, y: 60, width: 800, height: 520, zIndex: 25,
    minimized: false, maximized: false, fullscreen: false,
    ...overrides,
  });

  it('brings an occluded window to front and demotes any background fullscreen window via buildOpenedWindowList', () => {
    const winA = makeWindow({ id: 'win-finance', appId: 'finance', zIndex: 25, fullscreen: false });
    const winB = makeWindow({ id: 'win-students', appId: 'students', zIndex: 30, fullscreen: true });

    const next = buildOpenedWindowList({
      prev: [winA, winB],
      appId: 'finance',
      apps: sampleApps,
      windowBoundsByApp: {},
      nextZ: 31,
      vw: 1440,
      vh: 900,
    });

    const nextA = next.find((w) => w.appId === 'finance')!;
    const nextB = next.find((w) => w.appId === 'students')!;
    expect(nextA.minimized).toBe(false);
    expect(nextA.zIndex).toBe(31);
    expect(nextB.fullscreen).toBe(false);
  });

  it('restores a minimized window and focuses it on Dock click', () => {
    const winA = makeWindow({ id: 'win-finance', appId: 'finance', zIndex: 25, minimized: true });
    const winB = makeWindow({ id: 'win-students', appId: 'students', zIndex: 30, minimized: false });

    const next = buildOpenedWindowList({
      prev: [winA, winB],
      appId: 'finance',
      apps: sampleApps,
      windowBoundsByApp: {},
      nextZ: 31,
      vw: 1440,
      vh: 900,
    });

    const restored = next.find((w) => w.appId === 'finance')!;
    expect(restored.minimized).toBe(false);
    expect(restored.zIndex).toBe(31);
  });

  it('focuses an occluded window on Dock click/double-click without minimizing, and only minimizes when already top-most', () => {
    const onOpenApp = vi.fn();
    const onMinimizeApp = vi.fn();
    const windows: FloatingWindowState[] = [
      makeWindow({ id: 'win-finance', appId: 'finance', zIndex: 25, minimized: false }),
      makeWindow({ id: 'win-students', appId: 'students', zIndex: 40, minimized: false }),
    ];

    const { container } = render(
      <Dock
        dockApps={sampleApps}
        allApps={sampleApps}
        isDark={false}
        glassBlur={16}
        windows={windows}
        iconBgStyle="accent"
        iconColor="#ffffff"
        iconGlyphScale={100}
        primaryColor="#2563eb"
        onOpenApp={onOpenApp}
        onMinimizeApp={onMinimizeApp}
        onArrangeSideBySide={vi.fn()}
        onArrangeGrid={vi.fn()}
        onCloseAll={vi.fn()}
      />,
    );

    const financeBtn = container.querySelector('[data-osgl-dock-app="finance"]') as HTMLButtonElement;
    const studentsBtn = container.querySelector('[data-osgl-dock-app="students"]') as HTMLButtonElement;

    // Occluded window: click + double-click must focus, NEVER minimize
    fireEvent.click(financeBtn);
    fireEvent.doubleClick(financeBtn);
    expect(onOpenApp).toHaveBeenCalledWith('finance');
    expect(onMinimizeApp).not.toHaveBeenCalled();

    // Already top-most focused window: double-click minimizes it
    fireEvent.doubleClick(studentsBtn);
    expect(onMinimizeApp).toHaveBeenCalledWith('win-students');
  });
});

describe('OSGL TopMenuBar 1024px responsive compact layout', () => {
  const baseProps = {
    brandTitle: 'DijiOS Yönetim Paneli',
    brandSubtitle: 'Örnek Kurum Portalı',
    apps: sampleApps,
    widgets: [],
    showMobileLayout: false,
    isMobileViewport: false,
    previewDevice: 'auto' as const,
    setPreviewDevice: vi.fn(),
    arrangeMenuOpen: false,
    setArrangeMenuOpen: vi.fn(),
    arrangeWindows: vi.fn(),
    closeAllWindows: vi.fn(),
    dockVisible: true,
    onToggleDock: vi.fn(),
    widgetsVisible: true,
    onToggleWidgets: vi.fn(),
    enabledWidgets: {},
    onToggleWidgetItem: vi.fn(),
    onResetWidgetPositions: vi.fn(),
    onResetIcons: vi.fn(),
    onOpenApp: vi.fn(),
    onOpenSpotlight: vi.fn(),
    onToggleMode: vi.fn(),
    onSwitchToClassic: vi.fn(),
    isDark: false,
    effectiveIsLightBg: true,
    locale: 'tr' as const,
  };

  it('shows brandSubtitle and full Klasik label on wide desktop viewports (> 1120px)', () => {
    stubMatchMedia(false);
    const { container } = render(<TopMenuBar {...baseProps} />);
    const header = container.querySelector('[data-testid="osgl-top-menubar"]') as HTMLElement;
    expect(header.getAttribute('data-menubar-compact')).toBe('false');
    expect(container.querySelector('[data-testid="osgl-menubar-subtitle"]')).toBeTruthy();
    expect(container.querySelector('[data-testid="osgl-switch-classic-btn"]')?.textContent).toContain('Klasik');
  });

  it('switches to compact layout at <= 1120px (1024px) hiding subtitle & Classic text so left/right groups never overlap', () => {
    stubMatchMedia(true);
    const { container } = render(
      <TopMenuBar {...baseProps} headerRightSlot={<span data-testid="tenant-pill">2026-2027</span>} />,
    );
    const header = container.querySelector('[data-testid="osgl-top-menubar"]') as HTMLElement;
    const left = container.querySelector('[data-testid="osgl-menubar-left"]') as HTMLElement;
    const right = container.querySelector('[data-testid="osgl-menubar-right"]') as HTMLElement;
    const classicBtn = container.querySelector('[data-testid="osgl-switch-classic-btn"]') as HTMLButtonElement;

    expect(header.getAttribute('data-menubar-compact')).toBe('true');
    expect(container.querySelector('[data-testid="osgl-menubar-subtitle"]')).toBeNull();
    expect(classicBtn.textContent?.trim()).toBe('');
    expect(classicBtn.getAttribute('aria-label')).toBe('Klasik Web Görünümüne Geç');
    expect(container.querySelector('[data-testid="osgl-menubar-apps-btn"]')).toBeTruthy();
    expect(container.querySelector('[data-testid="tenant-pill"]')).toBeTruthy();
    expect(left.style.minWidth).toBe('0px');
    expect(right.style.flexShrink).toBe('0');
  });
});
