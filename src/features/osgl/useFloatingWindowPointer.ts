import React, { useEffect, useRef, useState } from 'react';
import type { FloatingWindowState, WindowBounds } from './types';
import type { MagneticGuideLine } from './widgetLayout';
import {
  clampWindowDragPosition,
  computeResizedWindowBounds,
  computeSnapBounds,
  computeUnmaximizeDragOrigin,
  computeWindowMagneticSnap,
  computeWindowResizeMagneticSnap,
  detectEdgeSnapZone,
  type ResizeDirection,
  type SnapZone,
} from './windowGeometry';

export function useFloatingWindowPointer({
  windows = [],
  dockVisible = true,
  setWindows,
  onFocus,
  onSnapWindow,
}: {
  windows?: FloatingWindowState[];
  dockVisible?: boolean;
  setWindows: React.Dispatch<React.SetStateAction<FloatingWindowState[]>>;
  onFocus: (id: string) => void;
  onSnapWindow: (id: string, zone: Exclude<SnapZone, null>) => void;
}) {
  const windowRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const [snapPreview, setSnapPreview] = useState<SnapZone>(null);
  const [magneticGuides, setMagneticGuides] = useState<MagneticGuideLine[]>([]);

  const getSiblingBounds = (excludeWinId: string): WindowBounds[] =>
    windows
      .filter((w) => w.id !== excludeWinId && !w.minimized && !w.maximized && !w.fullscreen)
      .map((w) => ({ x: w.x, y: w.y, width: w.width, height: w.height }));

  const dragRef = useRef<{
    winId: string;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
    winW: number;
    winH: number;
    curX: number;
    curY: number;
    wasMaximized: boolean;
    restoreFallback: WindowBounds;
    moved: boolean;
    snapZone: SnapZone;
    rafId: number | null;
  } | null>(null);

  const resizeRef = useRef<{
    winId: string;
    dir: ResizeDirection;
    startX: number;
    startY: number;
    orig: WindowBounds;
    cur: WindowBounds;
    rafId: number | null;
  } | null>(null);

  const handlePointerDownTitle = (
    e: React.PointerEvent<HTMLDivElement>,
    win: FloatingWindowState
  ) => {
    if (e.button !== 0 || win.fullscreen) return;
    if ((e.target as HTMLElement).closest('button')) return;
    onFocus(win.id);
    const vw = typeof window !== 'undefined' ? window.innerWidth : 1366;
    const vh = typeof window !== 'undefined' ? window.innerHeight : 860;
    const fallbackBounds: WindowBounds = win.restoreBounds ?? {
      x: Math.round(vw * 0.14),
      y: 24,
      width: Math.min(1080, Math.round(vw * 0.72)),
      height: Math.min(680, Math.round((vh - 44) * 0.78)),
    };
    dragRef.current = {
      winId: win.id,
      startX: e.clientX,
      startY: e.clientY,
      origX: win.x,
      origY: win.y,
      winW: win.width,
      winH: win.height,
      curX: win.x,
      curY: win.y,
      wasMaximized: win.maximized,
      restoreFallback: fallbackBounds,
      moved: false,
      snapZone: null,
      rafId: null,
    };
    setMagneticGuides([]);
    try {
      (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
    } catch {
      // Synthetic pointer events in unit tests may lack an active browser pointerId
    }
  };

  const handlePointerMoveTitle = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag) return;
    // If mouse button was already released at the monitor/browser edge without element pointerup firing,
    // immediately finalize (committing active snapZone!) so the window never keeps sliding with the cursor!
    if (
      (e.pointerType === 'mouse' || !e.pointerType) &&
      typeof e.buttons === 'number' &&
      e.buttons === 0 &&
      (e.nativeEvent.isTrusted || (e.nativeEvent as PointerEvent & { __forceButtonsCheck?: boolean }).__forceButtonsCheck)
    ) {
      finishDragTitle(e);
      return;
    }
    let dx = e.clientX - drag.startX;
    let dy = e.clientY - drag.startY;
    if (!drag.moved && Math.hypot(dx, dy) < 5) return;

    const vw = typeof window !== 'undefined' ? window.innerWidth : 1366;
    const vh = typeof window !== 'undefined' ? window.innerHeight : 860;

    if (drag.wasMaximized) {
      const origin = computeUnmaximizeDragOrigin(
        e.clientX,
        e.clientY,
        drag.restoreFallback,
        vw,
        vh
      );
      drag.wasMaximized = false;
      drag.startX = e.clientX;
      drag.startY = e.clientY;
      drag.origX = origin.x;
      drag.origY = origin.y;
      drag.winW = drag.restoreFallback.width;
      drag.winH = drag.restoreFallback.height;
      drag.curX = origin.x;
      drag.curY = origin.y;
      drag.moved = true;
      dx = 0;
      dy = 0;
      setWindows((prev) =>
        prev.map((w) =>
          w.id === drag.winId
            ? {
                ...w,
                maximized: false,
                restoreBounds: undefined,
                x: origin.x,
                y: origin.y,
                width: drag.restoreFallback.width,
                height: drag.restoreFallback.height,
              }
            : w
        )
      );
    }

    drag.moved = true;
    const nextZone = detectEdgeSnapZone(e.clientX, e.clientY, vw, vh, drag.snapZone);
    if (nextZone !== drag.snapZone) {
      drag.snapZone = nextZone;
      setSnapPreview(nextZone);
    }

    if (nextZone) {
      setMagneticGuides([]);
      const clampedEdge = clampWindowDragPosition(
        drag.origX + dx,
        drag.origY + dy,
        drag.winW,
        vw,
        vh
      );
      drag.curX = clampedEdge.x;
      drag.curY = clampedEdge.y;
    } else {
      const magnetic = computeWindowMagneticSnap({
        rawX: drag.origX + dx,
        rawY: drag.origY + dy,
        winW: drag.winW,
        winH: drag.winH,
        siblings: getSiblingBounds(drag.winId),
        vw,
        vh,
        dockVisible,
      });
      drag.curX = magnetic.x;
      drag.curY = magnetic.y;
      setMagneticGuides(magnetic.guides);
    }

    if (drag.rafId === null) {
      drag.rafId = requestAnimationFrame(() => {
        const el = windowRefs.current[drag.winId];
        if (el) {
          el.style.left = `${drag.curX}px`;
          el.style.top = `${drag.curY}px`;
        }
        drag.rafId = null;
      });
    }
  };

  const finishDragTitle = (e?: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag) return;
    if (drag.rafId !== null) cancelAnimationFrame(drag.rafId);
    if (e) {
      try {
        if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
          e.currentTarget.releasePointerCapture(e.pointerId);
        }
      } catch {
        // Ignore synthetic release errors
      }
    }
    const { winId, curX, curY, moved, snapZone } = drag;
    dragRef.current = null;
    setSnapPreview(null);
    setMagneticGuides([]);
    if (!moved) return;

    const el = windowRefs.current[winId];
    if (snapZone) {
      const vw = typeof window !== 'undefined' ? window.innerWidth : 1366;
      const vh = typeof window !== 'undefined' ? window.innerHeight : 860;
      if (el) {
        if (snapZone === 'maximize') {
          const maxBottomReserve = dockVisible ? 102 : 20;
          el.style.left = '14px';
          el.style.top = '10px';
          el.style.width = 'calc(100% - 28px)';
          el.style.height = `calc(100% - ${maxBottomReserve}px)`;
        } else {
          const snapped = computeSnapBounds(snapZone, vw, vh, dockVisible);
          el.style.left = `${snapped.x}px`;
          el.style.top = `${snapped.y}px`;
          el.style.width = `${snapped.width}px`;
          el.style.height = `${snapped.height}px`;
          el.style.setProperty('--osgl-win-body-h', `${Math.max(220, snapped.height - 38)}px`);
        }
      }
      onSnapWindow(winId, snapZone);
      return;
    }

    if (el) {
      el.style.left = `${curX}px`;
      el.style.top = `${curY}px`;
    }
    setWindows((prev) =>
      prev.map((w) => (w.id === winId ? { ...w, x: curX, y: curY, restoreBounds: undefined } : w))
    );
  };

  const cancelDragTitle = (e?: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag) return;
    if (drag.rafId !== null) cancelAnimationFrame(drag.rafId);
    if (e) {
      try {
        if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
          e.currentTarget.releasePointerCapture(e.pointerId);
        }
      } catch {
        // Ignore synthetic release errors
      }
    }
    const { winId, origX, origY } = drag;
    dragRef.current = null;
    setSnapPreview(null);
    setMagneticGuides([]);
    const el = windowRefs.current[winId];
    if (el) {
      el.style.left = `${origX}px`;
      el.style.top = `${origY}px`;
    }
  };

  const handlePointerDownResize = (
    e: React.PointerEvent<HTMLDivElement>,
    win: FloatingWindowState,
    dir: ResizeDirection
  ) => {
    e.stopPropagation();
    if (e.button !== 0 || win.maximized || win.fullscreen) return;
    onFocus(win.id);
    const orig: WindowBounds = { x: win.x, y: win.y, width: win.width, height: win.height };
    resizeRef.current = {
      winId: win.id,
      dir,
      startX: e.clientX,
      startY: e.clientY,
      orig,
      cur: { ...orig },
      rafId: null,
    };
    setMagneticGuides([]);
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMoveResize = (e: React.PointerEvent<HTMLDivElement>) => {
    const res = resizeRef.current;
    if (!res) return;
    const vw = typeof window !== 'undefined' ? window.innerWidth : 1366;
    const vh = typeof window !== 'undefined' ? window.innerHeight : 860;
    const rawBounds = computeResizedWindowBounds(
      res.orig,
      res.dir,
      e.clientX - res.startX,
      e.clientY - res.startY,
      vw,
      vh
    );
    const magnetic = computeWindowResizeMagneticSnap({
      rawBounds,
      dir: res.dir,
      siblings: getSiblingBounds(res.winId),
      vw,
      vh,
    });
    res.cur = magnetic.bounds;
    setMagneticGuides(magnetic.guides);
    if (res.rafId === null) {
      res.rafId = requestAnimationFrame(() => {
        const el = windowRefs.current[res.winId];
        if (el) {
          el.style.left = `${res.cur.x}px`;
          el.style.top = `${res.cur.y}px`;
          el.style.width = `${res.cur.width}px`;
          el.style.height = `${res.cur.height}px`;
          el.style.setProperty('--osgl-win-body-h', `${Math.max(220, res.cur.height - 38)}px`);
        }
        window.dispatchEvent(new Event('resize'));
        res.rafId = null;
      });
    }
  };

  const finishResize = () => {
    const res = resizeRef.current;
    if (!res) return;
    if (res.rafId !== null) cancelAnimationFrame(res.rafId);
    const { winId, cur } = res;
    resizeRef.current = null;
    setMagneticGuides([]);
    setWindows((prev) =>
      prev.map((w) => (w.id === winId ? { ...w, ...cur, restoreBounds: undefined } : w))
    );
    if (typeof window !== 'undefined') {
      requestAnimationFrame(() => window.dispatchEvent(new Event('resize')));
    }
  };

  const latestFinishRef = useRef({ finishDragTitle, finishResize, cancelDragTitle });
  latestFinishRef.current = { finishDragTitle, finishResize, cancelDragTitle };

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onGlobalRelease = () => {
      if (dragRef.current) latestFinishRef.current.finishDragTitle();
      if (resizeRef.current) latestFinishRef.current.finishResize();
    };
    const onWindowBlur = () => {
      if (dragRef.current) latestFinishRef.current.finishDragTitle();
      if (resizeRef.current) latestFinishRef.current.finishResize();
    };
    window.addEventListener('pointerup', onGlobalRelease, true);
    window.addEventListener('mouseup', onGlobalRelease, true);
    window.addEventListener('blur', onWindowBlur);
    return () => {
      window.removeEventListener('pointerup', onGlobalRelease, true);
      window.removeEventListener('mouseup', onGlobalRelease, true);
      window.removeEventListener('blur', onWindowBlur);
    };
  }, []);

  const isDraggingWindow = (winId: string) => dragRef.current?.winId === winId;

  return {
    windowRefs,
    snapPreview,
    magneticGuides,
    isDraggingWindow,
    handlePointerDownTitle,
    handlePointerMoveTitle,
    finishDragTitle,
    cancelDragTitle,
    handlePointerDownResize,
    handlePointerMoveResize,
    finishResize,
  };
}
