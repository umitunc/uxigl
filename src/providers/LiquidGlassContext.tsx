import React, { Suspense, createContext, lazy, useContext, useEffect, useMemo } from 'react';

const LazyGlassStyles = lazy(() =>
  import('../components/liquid-glass/glass-layer').then((mod) => ({
    default: mod.GlassStyles,
  }))
);

let cachedWebGL2Support: boolean | null = null;

/**
 * Checks once whether the current environment supports WebGL2.
 * Returns `false` in SSR, jsdom test environments, or browsers without WebGL2.
 */
export function supportsWebGL2(): boolean {
  if (cachedWebGL2Support !== null) {
    return cachedWebGL2Support;
  }
  if (typeof document === 'undefined' || typeof window === 'undefined') {
    cachedWebGL2Support = false;
    return false;
  }
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2');
    cachedWebGL2Support = Boolean(gl);
    if (gl) {
      try {
        (gl as WebGL2RenderingContext)
          .getExtension?.('WEBGL_lose_context')
          ?.loseContext();
      } catch {
        // Ignore browsers that block manual context release on probe canvas.
      }
    }
  } catch {
    cachedWebGL2Support = false;
  }
  return cachedWebGL2Support;
}

const LiquidGlassContext = createContext<boolean>(false);
const LiquidGlassModeContext = createContext<'default' | 'quality' | 'performance'>('default');

export interface LiquidGlassProviderProps {
  /** When false, WebGL2 liquid-glass effects are completely disabled (zero overhead). */
  active: boolean;
  children: React.ReactNode;
}

export const LiquidGlassProvider: React.FC<LiquidGlassProviderProps> = ({
  active,
  children,
}) => {
  const isActive = useMemo(() => Boolean(active && supportsWebGL2()), [active]);

  useEffect(() => {
    if (!isActive) return;
    // Warm-start the shared WebGL2 engine immediately so parallel shader compilation
    // overlaps with lazy bridge chunk loading.
    void import('../components/liquid-glass/engine').then((mod) => {
      mod.getGlassEngine();
    });
  }, [isActive]);

  return (
    <LiquidGlassModeContext.Provider value={active ? 'quality' : 'performance'}>
      <LiquidGlassContext.Provider value={isActive}>
        {isActive && (
          <Suspense fallback={null}>
            <LazyGlassStyles />
          </Suspense>
        )}
        {children}
      </LiquidGlassContext.Provider>
    </LiquidGlassModeContext.Provider>
  );
};

/**
 * Returns `true` only when Liquid Glass WebGL2 mode is explicitly active
 * (e.g., Theme Studio "Kalite Modu (WebGL Aurora + Liquid Glass)" or `webglEnabled`)
 * and the runtime supports WebGL2.
 */
export function useLiquidGlassActive(): boolean {
  return useContext(LiquidGlassContext);
}

/**
 * Returns `true` when an ancestor `<LiquidGlassProvider active={false}>` explicitly
 * enabled Performance Mode (flat, high-contrast surfaces with zero blur/canvas/host).
 */
export function useLiquidGlassPerformanceMode(): boolean {
  return useContext(LiquidGlassModeContext) === 'performance';
}
