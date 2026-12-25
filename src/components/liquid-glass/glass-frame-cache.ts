'use client'

// glass-frame-cache — shared per-frame DOM measurement cache (WeakMap), ancestor surface &
// opacity inspection, capture-phase animationend/transitionend listener registry, and
// viewport-prioritized frame budget constants for bulk initial mounts.

import { isDarkScope } from './glass-backdrop-fallback'

export type SurfaceInspection = {
  /** First painted ancestor background color, or the root color-scheme fallback. */
  color: string
  /** True when any ancestor along the chain currently has computed opacity < 0.99. */
  hasTranslucentAncestor: boolean
}

/** Max milliseconds per animation frame allocated to initial bulk-mount glass paints. */
export const INITIAL_MOUNT_FRAME_BUDGET_MS = 7

/** Fallback one-shot safety repaint delay (ms) when a fading ancestor is detected on initial paint. */
export const FADE_SAFETY_REPAINT_MS = 280

const isVisibleColor = (color: string) =>
  !!color && color !== 'transparent' && !/rgba\(.*,\s*0\)$/.test(color) && !/\/\s*0\)$/.test(color)

let frameActive = false
let frameId = 0
let styleCache = new WeakMap<Element, CSSStyleDeclaration>()
let rectCache = new WeakMap<Element, DOMRect>()
let surfaceCache = new WeakMap<Element, SurfaceInspection>()

/** Starts a new animation-frame cache scope; resets per-frame WeakMaps. */
export function beginGlassFrame(): number {
  frameId += 1
  styleCache = new WeakMap<Element, CSSStyleDeclaration>()
  rectCache = new WeakMap<Element, DOMRect>()
  surfaceCache = new WeakMap<Element, SurfaceInspection>()
  frameActive = true
  return frameId
}

/** Ends the active animation-frame cache scope and releases WeakMap references. */
export function endGlassFrame(): void {
  frameActive = false
  styleCache = new WeakMap<Element, CSSStyleDeclaration>()
  rectCache = new WeakMap<Element, DOMRect>()
  surfaceCache = new WeakMap<Element, SurfaceInspection>()
}

/** Runs `fn` inside a frame cache scope (reusing the outer frame if already active). */
export function withGlassFrameCache<T>(fn: () => T): T {
  if (frameActive) return fn()
  beginGlassFrame()
  try {
    return fn()
  } finally {
    endGlassFrame()
  }
}

/** Returns the monotonically increasing frame identifier. */
export function currentGlassFrameId(): number {
  return frameId
}

/** Frame-cached `getComputedStyle(el)` to avoid repeated style recalcs within one frame. */
export function getFrameComputedStyle(el: Element): CSSStyleDeclaration {
  if (!frameActive) return getComputedStyle(el)
  let style = styleCache.get(el)
  if (!style) {
    style = getComputedStyle(el)
    styleCache.set(el, style)
  }
  return style
}

/** Frame-cached `el.getBoundingClientRect()` to avoid repeated layout reads within one frame. */
export function getFrameBoundingClientRect(el: Element): DOMRect {
  if (!frameActive) return el.getBoundingClientRect()
  let rect = rectCache.get(el)
  if (!rect) {
    rect = el.getBoundingClientRect()
    rectCache.set(el, rect)
  }
  return rect
}

/** Evicts a single element from the active frame's style/surface caches after an intentional probe mutation. */
export function invalidateElementFrameStyle(el: Element): void {
  if (!frameActive) return
  styleCache.delete(el)
  surfaceCache.delete(el)
}

/**
 * Walks ancestors of `el` once per frame (memoized per ancestor node in a frame WeakMap) to find:
 * - `color`: nearest ancestor with a non-transparent painted background (or color-scheme fallback)
 * - `hasTranslucentAncestor`: whether any ancestor has computed `opacity < 0.99` (e.g. active modal fade-in)
 */
export function inspectSurfaceOf(el: Element | null): SurfaceInspection {
  if (!el) {
    return {
      color: isDarkScope(null) ? 'rgb(10 15 27)' : 'rgb(255 255 255)',
      hasTranslucentAncestor: false,
    }
  }
  if (frameActive) {
    const cached = surfaceCache.get(el)
    if (cached) return cached
  }

  const chain: Element[] = []
  let cur: Element | null = el
  let hit: SurfaceInspection | undefined
  while (cur) {
    if (frameActive) {
      const cached = surfaceCache.get(cur)
      if (cached) {
        hit = cached
        break
      }
    }
    chain.push(cur)
    cur = cur.parentElement
  }

  let color = hit ? hit.color : ''
  let hasTranslucentAncestor = hit ? hit.hasTranslucentAncestor : false
  if (!hit) {
    color = isDarkScope(el) ? 'rgb(10 15 27)' : 'rgb(255 255 255)'
  }

  let result: SurfaceInspection = { color, hasTranslucentAncestor }
  for (let i = chain.length - 1; i >= 0; i--) {
    const node = chain[i]
    const st = getFrameComputedStyle(node)
    const opacity = Number(st.opacity)
    if (!Number.isNaN(opacity) && opacity < 0.99) {
      hasTranslucentAncestor = true
    }
    if (isVisibleColor(st.backgroundColor)) {
      color = st.backgroundColor
    }
    result = { color, hasTranslucentAncestor }
    if (frameActive) surfaceCache.set(node, result)
  }

  return result
}

/**
 * Computes viewport paint priority for an element (lower = higher priority).
 * Elements inside the visible viewport paint first (top-to-bottom), followed by off-viewport hosts.
 */
export function viewportPriorityOf(el: Element | null): number {
  if (!el || typeof window === 'undefined') return Number.MAX_SAFE_INTEGER
  const rect = getFrameBoundingClientRect(el)
  const vh = window.innerHeight || 0
  const vw = window.innerWidth || 0
  const inVertical = rect.bottom > 0 && rect.top < vh
  const inHorizontal = rect.right > 0 && rect.left < vw
  if (inVertical && inHorizontal) {
    return Math.max(0, rect.top) + Math.max(0, rect.left) * 1e-4
  }
  const dy = rect.bottom <= 0 ? -rect.bottom : rect.top >= vh ? rect.top - vh : 0
  const dx = rect.right <= 0 ? -rect.right : rect.left >= vw ? rect.left - vw : 0
  return 1_000_000 + dy + dx
}

type MotionEntry = {
  host: Element
  canvas: HTMLCanvasElement
  onEnd: () => void
}

const motionEntries = new Set<MotionEntry>()
let motionBound = false

function handleDocumentMotionEnd(e: Event) {
  const target = e.target instanceof Element ? e.target : null
  if (!target) return
  for (const entry of motionEntries) {
    if (target === entry.canvas || entry.canvas.contains(target)) continue
    if (target.contains(entry.host)) {
      entry.onEnd()
    }
  }
}

/**
 * Subscribes a `[data-glass-host]` to document-level capture-phase `animationend` and
 * `transitionend` events. Only fires when an ancestor (or the host itself, excluding its internal
 * canvas) completes an animation/transition, so faded-in modals/drawers immediately repaint cleanly.
 */
export function subscribeAncestorMotionEnd(
  host: Element,
  canvas: HTMLCanvasElement,
  onEnd: () => void,
): () => void {
  const entry: MotionEntry = { host, canvas, onEnd }
  motionEntries.add(entry)
  if (!motionBound && typeof document !== 'undefined') {
    motionBound = true
    document.addEventListener('animationend', handleDocumentMotionEnd, { capture: true })
    document.addEventListener('transitionend', handleDocumentMotionEnd, { capture: true })
  }
  return () => {
    motionEntries.delete(entry)
    if (motionBound && motionEntries.size === 0 && typeof document !== 'undefined') {
      motionBound = false
      document.removeEventListener('animationend', handleDocumentMotionEnd, { capture: true })
      document.removeEventListener('transitionend', handleDocumentMotionEnd, { capture: true })
    }
  }
}
