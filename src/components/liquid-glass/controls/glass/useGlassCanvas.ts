'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

import { useLiquidGlassActive, useLiquidGlassPerformanceMode } from '../../../../providers/LiquidGlassContext'
import type { GlassViewHandle, GlassViewSpec, GlassViewStats } from './runtime'

/**
 * Registers a canvas with the shared glass renderer. The spec is read fresh every
 * frame, so callers keep animation state in refs and simply return a new spec.
 *
 * `failed`: the glass cannot be drawn (Performance Mode `active={false}`, no WebGL2, or lost
 * context). The control then unmounts its canvas and renders a flat CSS look in its place.
 */
export function useGlassCanvas(spec: GlassViewSpec, options?: { autoInvalidate?: boolean }) {
  const liquidGlassActive = useLiquidGlassActive()
  const isPerfMode = useLiquidGlassPerformanceMode() && !liquidGlassActive
  const autoInvalidate = options?.autoInvalidate ?? true
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const specRef = useRef(spec)
  specRef.current = spec
  const handle = useRef<GlassViewHandle | null>(null)
  const [runtimeFailed, setRuntimeFailed] = useState(false)

  useEffect(() => {
    if (!liquidGlassActive) {
      setRuntimeFailed(false)
      return
    }
    const canvas = canvasRef.current
    if (!canvas) return
    let disposed = false
    // The renderer loads lazily: it is the control's own chunk, fetched when one is on the page.
    import('./runtime')
      .then(({ getGlassRuntime }) => getGlassRuntime())
      .then((runtime) => runtime.createView(canvas, () => specRef.current, (gone) => !disposed && setRuntimeFailed(gone)))
      .then((view) => {
        if (disposed) view.dispose()
        else handle.current = view
      })
      .catch((error) => {
        console.warn('Liquid glass renderer unavailable', error)
        if (!disposed) setRuntimeFailed(true)
      })
    return () => {
      disposed = true
      handle.current?.dispose()
      handle.current = null
    }
  }, [liquidGlassActive])

  // Any React render (new props, theme, size) repaints once unless caller manages invalidation explicitly.
  useEffect(() => {
    if (liquidGlassActive && autoInvalidate) handle.current?.invalidate()
  })

  const invalidate = useCallback(() => handle.current?.invalidate(), [])
  /** Running totals of GPU passes for this canvas (zero until the renderer is up). */
  const stats = useCallback((): GlassViewStats => handle.current?.stats() ?? { renders: 0, ms: 0 }, [])
  const failed = !liquidGlassActive || runtimeFailed
  return { canvasRef, invalidate, stats, failed, liquidGlassActive, isPerfMode }
}
