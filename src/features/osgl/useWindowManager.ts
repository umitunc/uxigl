import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  OS_THEME_STUDIO_APP_ID,
  type AppWindowOpenMode,
  type FixedWindowSize,
  type FloatingWindowState,
  type OSWorkspaceApp,
  type PersistedOSGLState,
  type QualityMode,
  type WindowArrangeMode,
  type WindowBounds,
  type WindowOpenMode,
} from './types';
import { clampWindowToViewport, type SnapZone } from './windowGeometry';
import {
  applyArrangeWindows,
  applySnapWindow,
  applyToggleFullscreen,
  applyToggleMaximize,
  buildOpenedWindowList,
  buildSideBySideWindowList,
  normalizeWindowZIndices,
  sanitizePersistedWindows,
  WINDOW_Z_BASE,
  WINDOW_Z_MAX,
} from './windowStateReducers';

export { clampWindowToViewport };

function notifyWindowReflow() {
  if (typeof window === 'undefined') return;
  window.requestAnimationFrame(() => {
    window.dispatchEvent(new Event('resize'));
  });
}

export function useWindowManager({
  apps,
  savedState,
  scopeKey,
  showMobileLayout,
  setMobileOpenAppId,
  windowAnimation,
  windowMinimizeAnimation = 'scale',
  windowAnimationIntensity = 100,
  qualityMode,
  dockVisible = true,
  windowOpenMode,
  fixedWindowSize,
  onSyncFixedWindowSize,
  windowOpenModeByApp,
  notify,
}: {
  apps: OSWorkspaceApp[];
  savedState: PersistedOSGLState | null;
  scopeKey?: string;
  showMobileLayout: boolean;
  setMobileOpenAppId: (id: string | null) => void;
  windowAnimation: boolean;
  windowMinimizeAnimation?: import('./types').WindowMinimizeAnimation;
  windowAnimationIntensity?: number;
  qualityMode: QualityMode;
  dockVisible?: boolean;
  windowOpenMode?: WindowOpenMode;
  fixedWindowSize?: FixedWindowSize;
  onSyncFixedWindowSize?: (size: FixedWindowSize) => void;
  windowOpenModeByApp?: Record<string, AppWindowOpenMode>;
  notify: (input: {
    title: string;
    description: string;
    tone: 'info' | 'success' | 'warning' | 'danger';
  }) => void;
}) {
  const allowedIds = useMemo(() => {
    const next = new Set(apps.map((a) => a.id));
    next.add(OS_THEME_STUDIO_APP_ID);
    return next;
  }, [apps]);

  const sanitizeWindows = useCallback(
    (rawWindows?: FloatingWindowState[], winMaxVer?: number): FloatingWindowState[] =>
      sanitizePersistedWindows({
        rawWindows,
        allowedIds,
        winMaxVer,
        vw: typeof window !== 'undefined' ? window.innerWidth : 1280,
        vh: typeof window !== 'undefined' ? window.innerHeight : 820,
      }),
    [allowedIds]
  );

  const initialWindows = useMemo(
    () => sanitizeWindows(savedState?.windows, savedState?.windowMaxVersion),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );
  const [windows, setWindows] = useState<FloatingWindowState[]>(initialWindows);
  const [windowBoundsByApp, setWindowBoundsByApp] = useState<Record<string, WindowBounds>>(
    () => savedState?.windowBoundsByApp ?? {}
  );
  const initialTopZ = initialWindows.reduce((maxZ, w) => Math.max(maxZ, w.zIndex), WINDOW_Z_BASE);
  const [topZ, setTopZ] = useState(initialTopZ);
  const topZRef = useRef(initialTopZ);
  const windowsRef = useRef(windows);
  windowsRef.current = windows;
  const [closingWindowIds, setClosingWindowIds] = useState<string[]>([]);
  const [minimizingWindowIds, setMinimizingWindowIds] = useState<string[]>([]);
  const [highlightedWindowId, setHighlightedWindowId] = useState<string | null>(null);
  const highlightTimerRef = useRef<number | null>(null);

  const allocateZ = useCallback((count = 1): number => {
    const highestCurrent = windowsRef.current.reduce(
      (maxZ, w) => Math.max(maxZ, Number.isFinite(w.zIndex) ? w.zIndex : WINDOW_Z_BASE),
      WINDOW_Z_BASE
    );
    if (highestCurrent > topZRef.current) {
      topZRef.current = highestCurrent;
    }
    if (topZRef.current + count > WINDOW_Z_MAX) {
      const normalized = normalizeWindowZIndices(windowsRef.current);
      windowsRef.current = normalized.windows;
      setWindows(normalized.windows);
      topZRef.current = normalized.topZ;
    }
    const start = topZRef.current + 1;
    topZRef.current += count;
    setTopZ(topZRef.current);
    return start;
  }, []);

  const prevScopeRef = useRef(scopeKey);
  useEffect(() => {
    if (prevScopeRef.current !== scopeKey) {
      prevScopeRef.current = scopeKey;
      const nextSanitized = sanitizeWindows(savedState?.windows, savedState?.windowMaxVersion);
      const resetZ = nextSanitized.reduce((maxZ, w) => Math.max(maxZ, w.zIndex), WINDOW_Z_BASE);
      topZRef.current = resetZ;
      setWindows(nextSanitized);
      setWindowBoundsByApp(savedState?.windowBoundsByApp ?? {});
      setTopZ(resetZ);
    } else {
      setWindows((prev) => prev.filter((w) => allowedIds.has(w.appId)));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scopeKey, allowedIds, sanitizeWindows]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleViewportResize = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      setWindows((prev) => {
        let changed = false;
        const next = prev.map((w) => {
          const clamped = clampWindowToViewport(w, vw, vh);
          if (clamped !== w) changed = true;
          return clamped;
        });
        return changed ? next : prev;
      });
    };
    window.addEventListener('resize', handleViewportResize);
    return () => window.removeEventListener('resize', handleViewportResize);
  }, []);

  useEffect(() => {
    setWindowBoundsByApp((prev) => {
      let changed = false;
      const next = { ...prev };
      windows.forEach((w) => {
        if (w.maximized || w.fullscreen) return;
        const targetBounds = w.restoreBounds ?? { x: w.x, y: w.y, width: w.width, height: w.height };
        const cur = next[w.appId];
        if (
          !cur ||
          cur.x !== targetBounds.x ||
          cur.y !== targetBounds.y ||
          cur.width !== targetBounds.width ||
          cur.height !== targetBounds.height
        ) {
          next[w.appId] = targetBounds;
          changed = true;
        }
      });
      return changed ? next : prev;
    });
  }, [windows]);

  const openApp = useCallback(
    (appId: string) => {
      if (!allowedIds.has(appId)) return;
      if (showMobileLayout) {
        setMobileOpenAppId(appId);
        return;
      }
      const nextZ = allocateZ(1);
      const existingWin = windowsRef.current.find((w) => w.appId === appId);
      if (existingWin && !existingWin.minimized) {
        if (highlightTimerRef.current !== null) window.clearTimeout(highlightTimerRef.current);
        setHighlightedWindowId(existingWin.id);
        highlightTimerRef.current = window.setTimeout(() => {
          setHighlightedWindowId(null);
          highlightTimerRef.current = null;
        }, 600);
      }
      const vw = typeof window !== 'undefined' ? window.innerWidth : 1366;
      const vh = typeof window !== 'undefined' ? window.innerHeight : 860;
      setWindows((prev) =>
        buildOpenedWindowList({
          prev,
          appId,
          apps,
          windowBoundsByApp,
          windowOpenMode,
          fixedWindowSize,
          windowOpenModeByApp,
          nextZ,
          vw,
          vh,
        })
      );
      notifyWindowReflow();
    },
    [
      allowedIds,
      apps,
      showMobileLayout,
      windows,
      windowBoundsByApp,
      windowOpenMode,
      fixedWindowSize,
      windowOpenModeByApp,
      allocateZ,
      setMobileOpenAppId,
    ]
  );

  const openSideBySidePair = useCallback(
    (leftAppId: string, rightAppId: string) => {
      if (!allowedIds.has(leftAppId) || !allowedIds.has(rightAppId)) return;
      if (showMobileLayout) {
        setMobileOpenAppId(leftAppId);
        return;
      }
      const vw = typeof window !== 'undefined' ? window.innerWidth : 1366;
      const vh = typeof window !== 'undefined' ? window.innerHeight : 860;
      const z1 = allocateZ(2);
      setWindows((prev) =>
        buildSideBySideWindowList({ prev, leftAppId, rightAppId, z1, vw, vh, dockVisible })
      );
      notifyWindowReflow();
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [apps, showMobileLayout, dockVisible, allocateZ, setMobileOpenAppId]
  );

  const focusWindow = (winId: string) => {
    const visible = windowsRef.current.filter((w) => !w.minimized);
    const currentTop =
      visible.length > 0
        ? visible.reduce((best, cur) => {
            if (Boolean(cur.fullscreen) !== Boolean(best.fullscreen)) {
              return cur.fullscreen ? cur : best;
            }
            return cur.zIndex >= best.zIndex ? cur : best;
          })
        : null;
    if (currentTop?.id === winId && currentTop.zIndex <= WINDOW_Z_MAX) {
      return;
    }
    const nextZ = allocateZ(1);
    setWindows((prev) =>
      prev.map((w) => {
        if (w.id === winId) return { ...w, zIndex: nextZ };
        if (w.fullscreen) return { ...w, fullscreen: false };
        return w;
      })
    );
  };

  const closeWindow = (winId: string) => {
    if (windowAnimation && qualityMode === 'quality') {
      setClosingWindowIds((prev) => (prev.includes(winId) ? prev : [...prev, winId]));
      window.setTimeout(() => {
        setWindows((prev) => prev.filter((w) => w.id !== winId));
        setClosingWindowIds((prev) => prev.filter((id) => id !== winId));
      }, 150);
    } else {
      setWindows((prev) => prev.filter((w) => w.id !== winId));
    }
  };

  const toggleMinimize = (winId: string) => {
    const target = windows.find((w) => w.id === winId);
    if (!target) return;
    if (
      !target.minimized &&
      windowAnimation &&
      qualityMode === 'quality' &&
      windowMinimizeAnimation !== 'none' &&
      windowAnimationIntensity > 0
    ) {
      const durationMs = Math.max(
        90,
        Math.min(340, Math.round(180 * (windowAnimationIntensity / 100)))
      );
      setMinimizingWindowIds((prev) => (prev.includes(winId) ? prev : [...prev, winId]));
      window.setTimeout(() => {
        setWindows((prev) =>
          prev.map((w) => (w.id === winId ? { ...w, minimized: true, fullscreen: false } : w))
        );
        setMinimizingWindowIds((prev) => prev.filter((id) => id !== winId));
      }, durationMs);
    } else {
      setWindows((prev) =>
        prev.map((w) => (w.id === winId ? { ...w, minimized: !w.minimized, fullscreen: false } : w))
      );
    }
  };

  const toggleMaximize = (winId: string) => {
    const nextZ = allocateZ(1);
    setWindows((prev) => applyToggleMaximize(prev, winId, nextZ));
    notifyWindowReflow();
  };

  const toggleFullscreen = (winId: string) => {
    const nextZ = allocateZ(1);
    setWindows((prev) => applyToggleFullscreen(prev, winId, nextZ));
    notifyWindowReflow();
  };

  const snapWindow = (winId: string, zone: Exclude<SnapZone, null>) => {
    const vw = typeof window !== 'undefined' ? window.innerWidth : 1366;
    const vh = typeof window !== 'undefined' ? window.innerHeight : 860;
    const nextZ = allocateZ(1);
    setWindows((prev) => applySnapWindow(prev, winId, zone, nextZ, vw, vh, dockVisible));
    notifyWindowReflow();
  };

  const latestRef = useRef({ windows, closingWindowIds, minimizingWindowIds, toggleMinimize, toggleFullscreen });
  latestRef.current = { windows, closingWindowIds, minimizingWindowIds, toggleMinimize, toggleFullscreen };
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || e.defaultPrevented) return;
      if (
        document.querySelector(
          '[role="dialog"][aria-modal="true"], [role="alertdialog"], .sheetgl-container--fullscreen, [data-osgl-modal="true"]'
        )
      ) {
        return;
      }
      const openPopover = document.querySelector<HTMLElement>(
        '[data-osgl-popover="true"], [data-macos-window="true"] [role="dialog"]'
      );
      if (openPopover) {
        const closeBtn = openPopover.querySelector<HTMLElement>(
          '[data-osgl-popover-close="true"], button[aria-label*="Kapat" i], button[aria-label*="Close" i]'
        );
        if (closeBtn) {
          e.preventDefault();
          closeBtn.click();
        }
        return;
      }
      const { windows: wins, closingWindowIds: closing, minimizingWindowIds: minimizing, toggleMinimize: minimizeFn, toggleFullscreen: exitFullFn } =
        latestRef.current;
      const activeTop = wins
        .filter((w) => !w.minimized && !closing.includes(w.id) && !minimizing.includes(w.id))
        .sort((a, b) => b.zIndex - a.zIndex)[0];
      if (!activeTop) return;
      e.preventDefault();
      if (activeTop.fullscreen) exitFullFn(activeTop.id);
      else minimizeFn(activeTop.id);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const arrangeWindows = (mode: WindowArrangeMode) => {
    if (windows.every((w) => w.minimized)) return;
    const vw = typeof window !== 'undefined' ? window.innerWidth : 1280;
    const vh = typeof window !== 'undefined' ? window.innerHeight : 820;
    setWindows((prev) => applyArrangeWindows(prev, mode, vw, vh, dockVisible));
    notifyWindowReflow();
    notify({
      title: 'Pencereler Düzenlendi',
      description:
        mode === 'quadrants'
          ? '4 köşe (2×2 kadran) pencere dizilimi uygulandı.'
          : mode === 'grid'
            ? 'Izgara (Grid) dizilimi uygulandı.'
            : mode === 'side-by-side'
              ? 'Yan yana (Sol / Sağ) dizilim uygulandı.'
              : 'Kademeli (Cascade) dizilim uygulandı.',
      tone: 'info',
    });
  };

  const prevOpenModeRef = useRef<WindowOpenMode | undefined>(windowOpenMode);
  const prevFixedSizeRef = useRef<FixedWindowSize | undefined>(fixedWindowSize);
  const lastAppliedStudioSizeRef = useRef<{ width: number; height: number } | null>(null);

  useEffect(() => {
    const modeChanged = prevOpenModeRef.current !== windowOpenMode;
    const sizeChanged =
      prevFixedSizeRef.current?.width !== fixedWindowSize?.width ||
      prevFixedSizeRef.current?.height !== fixedWindowSize?.height;
    prevOpenModeRef.current = windowOpenMode;
    prevFixedSizeRef.current = fixedWindowSize;

    if (!modeChanged && !sizeChanged) return;
    if (sizeChanged && windowOpenMode !== 'fixed') return;

    const vw = typeof window !== 'undefined' ? window.innerWidth : 1366;
    const vh = typeof window !== 'undefined' ? window.innerHeight : 860;

    setWindows((prev) => {
      const studioWin = prev.find((w) => w.appId === OS_THEME_STUDIO_APP_ID);
      if (!studioWin) return prev;

      return prev.map((w) => {
        if (w.appId !== OS_THEME_STUDIO_APP_ID) return w;

        if (windowOpenMode === 'maximized') {
          lastAppliedStudioSizeRef.current = null;
          return { ...w, minimized: false, maximized: true };
        }

        const targetW =
          windowOpenMode === 'fixed' && fixedWindowSize
            ? Math.min(vw - 32, Math.max(420, fixedWindowSize.width))
            : windowOpenMode === 'remember' && windowBoundsByApp[OS_THEME_STUDIO_APP_ID]
              ? Math.max(760, windowBoundsByApp[OS_THEME_STUDIO_APP_ID].width)
              : 820;

        const targetH =
          windowOpenMode === 'fixed' && fixedWindowSize
            ? Math.min(vh - 80, Math.max(320, fixedWindowSize.height))
            : windowOpenMode === 'remember' && windowBoundsByApp[OS_THEME_STUDIO_APP_ID]
              ? Math.max(540, windowBoundsByApp[OS_THEME_STUDIO_APP_ID].height)
              : 600;

        const nextBounds: WindowBounds =
          windowOpenMode === 'remember' && windowBoundsByApp[OS_THEME_STUDIO_APP_ID]
            ? {
                ...windowBoundsByApp[OS_THEME_STUDIO_APP_ID],
                width: targetW,
                height: targetH,
              }
            : {
                x: Math.max(24, Math.round((vw - targetW) / 2)),
                y: Math.max(16, Math.round((vh - 48 - targetH) / 2)),
                width: targetW,
                height: targetH,
              };

        if (windowOpenMode === 'fixed') {
          lastAppliedStudioSizeRef.current = { width: nextBounds.width, height: nextBounds.height };
        } else {
          lastAppliedStudioSizeRef.current = null;
        }

        return {
          ...w,
          minimized: false,
          maximized: false,
          bounds: nextBounds,
        };
      });
    });
    notifyWindowReflow();
  }, [windowOpenMode, fixedWindowSize, windowBoundsByApp]);

  // When in 'fixed' mode, resizing the Theme Studio window updates fixedWindowSize live
  useEffect(() => {
    if (windowOpenMode !== 'fixed' || !onSyncFixedWindowSize || !fixedWindowSize) return;
    const studioWin = windows.find((w) => w.appId === OS_THEME_STUDIO_APP_ID);
    if (!studioWin || studioWin.maximized || studioWin.fullscreen || studioWin.minimized) return;

    const w = Math.max(420, Math.min(2400, Math.round(studioWin.width)));
    const h = Math.max(320, Math.min(1600, Math.round(studioWin.height)));

    if (
      lastAppliedStudioSizeRef.current &&
      lastAppliedStudioSizeRef.current.width === w &&
      lastAppliedStudioSizeRef.current.height === h
    ) {
      return;
    }

    if (fixedWindowSize.width === w && fixedWindowSize.height === h) return;

    lastAppliedStudioSizeRef.current = { width: w, height: h };
    prevFixedSizeRef.current = { width: w, height: h };
    onSyncFixedWindowSize({ width: w, height: h });
  }, [windows, windowOpenMode, fixedWindowSize, onSyncFixedWindowSize]);

  const applyWindowOpenModeToAll = useCallback(() => {
    const vw = typeof window !== 'undefined' ? window.innerWidth : 1366;
    const vh = typeof window !== 'undefined' ? window.innerHeight : 860;

    setWindows((prev) =>
      prev.map((w, idx) => {
        if (windowOpenMode === 'maximized') {
          return { ...w, maximized: true, fullscreen: false };
        }
        if (windowOpenMode === 'fixed' && fixedWindowSize) {
          const targetW = Math.min(vw - 32, Math.max(420, fixedWindowSize.width));
          const targetH = Math.min(vh - 80, Math.max(320, fixedWindowSize.height));
          const offset = (idx % 5) * 20;
          return {
            ...w,
            maximized: false,
            fullscreen: false,
            bounds: {
              x: Math.max(24, Math.round((vw - targetW) / 2) + offset),
              y: Math.max(16, Math.round((vh - 48 - targetH) / 2) + offset),
              width: targetW,
              height: targetH,
            },
          };
        }
        if (windowOpenMode === 'optimum') {
          const isStudio = w.appId === OS_THEME_STUDIO_APP_ID;
          const appMeta = apps.find((a) => a.id === w.appId);
          const targetW = isStudio
            ? 820
            : appMeta?.defaultSize?.width ?? Math.min(1920, Math.round(vw * 0.84));
          const targetH = isStudio
            ? 600
            : appMeta?.defaultSize?.height ?? Math.min(1080, Math.round((vh - 48) * 0.86));
          return {
            ...w,
            maximized: false,
            fullscreen: false,
            bounds: {
              x: Math.max(24, Math.round((vw - targetW) / 2)),
              y: Math.max(16, Math.round((vh - 48 - targetH) / 2)),
              width: targetW,
              height: targetH,
            },
          };
        }
        return w;
      })
    );
    notifyWindowReflow();
  }, [apps, windowOpenMode, fixedWindowSize]);

  return {
    windows, setWindows, windowBoundsByApp, topZ, closingWindowIds, minimizingWindowIds, highlightedWindowId,
    openApp, openSideBySidePair, focusWindow, closeWindow,
    toggleMinimize, toggleMaximize, toggleFullscreen, snapWindow, arrangeWindows, applyWindowOpenModeToAll,
  };
}
