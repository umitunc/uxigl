'use client'

// glass-popup-motion — lightweight capture-phase ancestor motion listener and one-shot
// translucent-ancestor safety repaint guard for GlassPopupAnchor triggers (GlassPopoverTrigger,
// GlassDropdownMenuTrigger, GlassSelect trigger) so fading modals/OSGL windows never lock dark
// backdrop pixels into the initial WebGL canvas snapshot.

/** Fallback one-shot safety repaint delay (ms) when a fading ancestor (opacity < 0.99) is detected. */
export const POPUP_FADE_SAFETY_REPAINT_MS = 280

type PopupMotionEntry = {
  host: Element
  canvas: HTMLCanvasElement
  onEnd: () => void
}

const popupMotionEntries = new Set<PopupMotionEntry>()
let popupMotionBound = false

function handlePopupDocumentMotionEnd(event: Event): void {
  const target = event.target instanceof Element ? event.target : null
  if (!target) return
  for (const entry of popupMotionEntries) {
    if (target === entry.canvas || entry.canvas.contains(target)) continue
    if (target.contains(entry.host)) {
      entry.onEnd()
    }
  }
}

/**
 * Returns true if `el` or any of its DOM ancestors currently has computed `opacity < 0.99`
 * (e.g. an active modal or OSGL window fade-in animation).
 */
export function hasTranslucentAncestor(el: Element | null): boolean {
  for (let cur: Element | null = el; cur; cur = cur.parentElement) {
    const opacity = Number(getComputedStyle(cur).opacity)
    if (!Number.isNaN(opacity) && opacity < 0.99) return true
  }
  return false
}

export type PopupFadeGuard = {
  /** Checks ancestor opacity during surface refresh and arms at most one fallback safety repaint. */
  checkAncestors: () => void
  /** Removes document listeners and cancels any pending fallback timer. */
  dispose: () => void
}

/**
 * Subscribes a popup trigger host to shared capture-phase `animationend` / `transitionend` events
 * and arms a bounded one-shot safety fallback (`280ms`, max 1 per mount) when an ancestor is fading.
 */
export function createPopupFadeGuard(
  host: Element,
  canvas: HTMLCanvasElement,
  onRepaint: () => void,
): PopupFadeGuard {
  let safetyUsed = false
  let safetyTimer = 0

  const triggerRepaint = () => {
    if (safetyTimer) {
      clearTimeout(safetyTimer)
      safetyTimer = 0
    }
    onRepaint()
  }

  const entry: PopupMotionEntry = { host, canvas, onEnd: triggerRepaint }
  popupMotionEntries.add(entry)
  if (!popupMotionBound && typeof document !== 'undefined') {
    popupMotionBound = true
    document.addEventListener('animationend', handlePopupDocumentMotionEnd, { capture: true })
    document.addEventListener('transitionend', handlePopupDocumentMotionEnd, { capture: true })
  }

  return {
    checkAncestors: () => {
      if (safetyUsed || !hasTranslucentAncestor(host)) return
      safetyUsed = true
      safetyTimer = window.setTimeout(() => {
        safetyTimer = 0
        onRepaint()
      }, POPUP_FADE_SAFETY_REPAINT_MS)
    },
    dispose: () => {
      if (safetyTimer) {
        clearTimeout(safetyTimer)
        safetyTimer = 0
      }
      popupMotionEntries.delete(entry)
      if (popupMotionBound && popupMotionEntries.size === 0 && typeof document !== 'undefined') {
        popupMotionBound = false
        document.removeEventListener('animationend', handlePopupDocumentMotionEnd, { capture: true })
        document.removeEventListener('transitionend', handlePopupDocumentMotionEnd, { capture: true })
      }
    },
  }
}
