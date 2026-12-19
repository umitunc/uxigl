'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useOptionalTheme } from '../../providers/ThemeProvider';
import { OS_WALLPAPERS, startOSWebGLWallpaper, type OSWallpaperId } from './osglWallpapers';

export interface OSAuroraCanvasProps {
  /** Wallpaper preset used in Light mode. Default: `'bigsur'` (Big Sur Pastel). */
  lightWallpaper?: OSWallpaperId;
  /** Wallpaper preset used in Dark mode. Default: `'midnight'` (Midnight Studio). */
  darkWallpaper?: OSWallpaperId;
  /** Render a subtle translucent contrast veil over the aurora for WCAG text clarity. Default: `true`. */
  veil?: boolean;
  className?: string;
}

function readDomDarkMode(): boolean {
  if (typeof document === 'undefined') return false;
  const root = document.documentElement;
  return root.getAttribute('data-theme') === 'dark' || root.classList.contains('dark');
}

const CONTAINER_BASE_STYLE: React.CSSProperties = {
  position: 'absolute',
  inset: 0,
  zIndex: 0,
  overflow: 'hidden',
  pointerEvents: 'none',
};

const CANVAS_STYLE: React.CSSProperties = {
  display: 'block',
  width: '100%',
  height: '100%',
};

const VEIL_DARK_STYLE: React.CSSProperties = {
  position: 'absolute',
  inset: 0,
  background: 'linear-gradient(180deg, rgba(8, 12, 22, 0.24) 0%, rgba(8, 12, 22, 0.34) 100%)',
};

const VEIL_LIGHT_STYLE: React.CSSProperties = {
  position: 'absolute',
  inset: 0,
  background: 'linear-gradient(180deg, rgba(255, 255, 255, 0.28) 0%, rgba(255, 255, 255, 0.42) 100%)',
};

/**
 * Official OSGL Aurora (WebGL) backdrop component backed directly by `startOSWebGLWallpaper`
 * and `OS_WALLPAPERS` (`Big Sur Pastel` in Light mode, `Midnight Studio` in Dark mode).
 */
export const OSAuroraCanvas: React.FC<OSAuroraCanvasProps> = ({
  lightWallpaper = 'bigsur',
  darkWallpaper = 'midnight',
  veil = true,
  className = '',
}) => {
  const theme = useOptionalTheme();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [domDark, setDomDark] = useState<boolean>(readDomDarkMode);
  const isDark = theme ? theme.resolvedMode === 'dark' : domDark;
  const isDarkRef = useRef<boolean>(isDark);

  const activeId: OSWallpaperId = isDark ? darkWallpaper : lightWallpaper;
  const activePalette = OS_WALLPAPERS[activeId] ?? OS_WALLPAPERS.bigsur;
  const paletteRef = useRef(activePalette);
  const pausedRef = useRef<boolean>(false);

  useEffect(() => {
    isDarkRef.current = isDark;
    paletteRef.current = activePalette;
  }, [isDark, activePalette]);

  useEffect(() => {
    if (theme || typeof document === 'undefined' || typeof MutationObserver === 'undefined') return;
    const sync = () => setDomDark(readDomDarkMode());
    sync();
    const mo = new MutationObserver(sync);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class'] });
    return () => mo.disconnect();
  }, [theme]);

  useEffect(() => {
    let offscreen = false;
    let reducedMotion = false;
    const syncPaused = () => {
      pausedRef.current = offscreen || reducedMotion;
    };

    let mq: MediaQueryList | null = null;
    const onMotionChange = (e: MediaQueryListEvent) => {
      reducedMotion = e.matches;
      syncPaused();
    };
    if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
      mq = window.matchMedia('(prefers-reduced-motion: reduce)');
      reducedMotion = mq.matches;
      syncPaused();
      if (typeof mq.addEventListener === 'function') {
        mq.addEventListener('change', onMotionChange);
      }
    }

    let io: IntersectionObserver | null = null;
    const container = containerRef.current;
    if (container && typeof IntersectionObserver !== 'undefined') {
      io = new IntersectionObserver((entries) => {
        const entry = entries[entries.length - 1];
        if (!entry) return;
        offscreen = !entry.isIntersecting;
        syncPaused();
      });
      io.observe(container);
    }

    return () => {
      io?.disconnect();
      if (mq && typeof mq.removeEventListener === 'function') {
        mq.removeEventListener('change', onMotionChange);
      }
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    return startOSWebGLWallpaper(
      canvas,
      () => paletteRef.current,
      () => isDarkRef.current,
      undefined,
      () => pausedRef.current
    );
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      data-os-aurora={activeId}
      className={className}
      style={{
        ...CONTAINER_BASE_STYLE,
        background: activePalette.fallbackCss,
      }}
    >
      <canvas ref={canvasRef} style={CANVAS_STYLE} />
      {veil && <div style={isDark ? VEIL_DARK_STYLE : VEIL_LIGHT_STYLE} />}
    </div>
  );
};
