'use client'

// GlassSelect — a select whose list is one body of liquid glass with its trigger: it swells out
// of the whole button, holds on by a neck that thins and snaps, and closes by the same motion
// played backwards (GlassPopup, `glass-popup.tsx`).
//
//   <GlassSelect label="Role" placeholder="Pick a role" options={[{ value: 'admin', label: 'Admin' }]} />
//
// UI SDK owns the behaviour (keyboard, typeahead, focus, the top layer, positioning, ARIA); the
// kit's engine owns the material. Needs @ui-sdk/core and @ui-sdk/react.
// Without WebGL2 it is a plain frosted list.

import {
  Select,
  SelectContent,
  SelectEmpty,
  SelectInput,
  SelectItem,
  SelectLabel,
  SelectList,
  SelectTrigger,
  SelectValue,
} from '@ui-sdk/react/select'
import { isValidElement, useCallback, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'

import type { GlassTempo } from './engine'
import { GlassPopupAnchor, GlassPopupSurface, useGlassPopup } from './glass-popup'

export type GlassSelectOption = { value: string; label: ReactNode; disabled?: boolean }

export type GlassSelectSize = 'sm' | 'md' | 'lg'

export type GlassSelectProps = {
  label: ReactNode
  options: GlassSelectOption[]
  value?: string | null
  defaultValue?: string | null
  onValueChange?: (value: string | null) => void
  placeholder?: string
  disabled?: boolean
  name?: string
  /** Trigger pill height matching `GlassInput` & `GlassButton` (`sm`: 32px, `md`: 40px, `lg`: 48px). Default `'lg'`. */
  size?: GlassSelectSize
  /** Visually hides the label without reserving vertical flex gap above the trigger. Default `false`. */
  hideLabel?: boolean
  /** Text alignment inside the trigger pill. Default `'start'`. Set `'center'` for balanced centered labels. */
  align?: 'start' | 'center'
  /** Enables a compact sticky search input at the top of the dropdown with Turkish-aware filtering. Default `false`. */
  searchable?: boolean
  /** Placeholder text for the search input when `searchable` is enabled. */
  searchPlaceholder?: string
  /** `quick`: it opens in 250 ms and shuts in 200 (Emil Kowalski's timings for a list that opens), the same motion played faster. Default: the page's tempo (`setGlassTempo`), else `default`, the time it was made with. */
  tempo?: GlassTempo
  className?: string
}

const SELECT_SIDE_OFFSET = 12
const SELECT_VIEWPORT_PADDING = 12
const SELECT_MAX_LIST_HEIGHT = 340
const SELECT_POPUP_CHROME_Y = 12
const SELECT_SEARCH_BAR_HEIGHT = 44

const selectSizes: Record<GlassSelectSize, { trigger: string; padStart: string; padCenter: string; icon: string }> = {
  sm: { trigger: 'h-8 text-[13px] gap-1.5', padStart: 'pl-3.5 pr-3', padCenter: 'px-3', icon: 'size-3.5' },
  md: { trigger: 'h-10 text-sm gap-2', padStart: 'pl-4 pr-3.5', padCenter: 'px-3.5', icon: 'size-4' },
  lg: { trigger: 'h-12 text-[15px] gap-2', padStart: 'pl-5 pr-4', padCenter: 'px-4', icon: 'size-4' },
}

function isTurkishDocument(): boolean {
  if (typeof document === 'undefined') return false
  return (document.documentElement.lang || '').toLowerCase().startsWith('tr')
}

function extractOptionText(label: ReactNode, fallback: string): string {
  if (typeof label === 'string') return label
  if (typeof label === 'number') return String(label)
  if (Array.isArray(label)) {
    const joined = label.map((child) => extractOptionText(child, '')).join('')
    return joined || fallback
  }
  if (isValidElement<{ children?: ReactNode }>(label)) {
    const nested = extractOptionText(label.props.children, '')
    return nested || fallback
  }
  return fallback
}

/** Turkish-locale case-insensitive substring matcher (`İ`/`I`/`ı`/`i`, `Ş`, `Ç`, `Ğ`, `Ö`, `Ü`). */
export function turkishSelectMatches(text: string, query: string): boolean {
  const needle = query.trim().toLocaleLowerCase('tr-TR')
  if (!needle) return true
  return text.toLocaleLowerCase('tr-TR').includes(needle)
}

/**
 * Computes available vertical space above (`triggerRect.top - 12`) and below
 * (`viewportHeight - triggerRect.bottom - 12`) the trigger, accounting for `sideOffset` (12px),
 * so popups opening upward (`side="top"`) never overflow past `y < 0`.
 */
export function computeSelectAvailableHeight(
  triggerRect: Pick<DOMRect, 'top' | 'bottom'>,
  viewportHeight: number,
  side: 'top' | 'bottom' | null,
): { popupAvailable: number; above: number; below: number; resolvedSide: 'top' | 'bottom' } {
  const spaceAbove = Math.max(0, triggerRect.top - SELECT_VIEWPORT_PADDING)
  const spaceBelow = Math.max(0, viewportHeight - triggerRect.bottom - SELECT_VIEWPORT_PADDING)
  const above = Math.max(0, Math.floor(spaceAbove - SELECT_SIDE_OFFSET))
  const below = Math.max(0, Math.floor(spaceBelow - SELECT_SIDE_OFFSET))
  const resolvedSide: 'top' | 'bottom' =
    side === 'top' || side === 'bottom'
      ? side
      : below < SELECT_MAX_LIST_HEIGHT && above > below
        ? 'top'
        : 'bottom'
  return {
    popupAvailable: resolvedSide === 'top' ? above : below,
    above,
    below,
    resolvedSide,
  }
}

export function GlassSelect({
  label,
  options,
  value,
  defaultValue,
  onValueChange,
  placeholder,
  disabled,
  name,
  size = 'lg',
  hideLabel = false,
  align = 'start',
  searchable = false,
  searchPlaceholder,
  tempo,
  className = '',
}: GlassSelectProps) {
  const popup = useGlassPopup({ matchWidth: true, tempo })
  const controlled = value !== undefined ? { value } : {}
  const initial = defaultValue !== undefined ? { defaultValue } : {}
  const centered = align === 'center'
  const sz = selectSizes[size]

  const triggerRef = useRef<HTMLButtonElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const [isOpen, setIsOpen] = useState(false)

  const syncAvailableHeight = useCallback(() => {
    const triggerEl = triggerRef.current
    const contentEl = contentRef.current
    if (!triggerEl || !contentEl || typeof window === 'undefined') return
    const sideAttr = contentEl.getAttribute('data-side')
    const side = sideAttr === 'top' || sideAttr === 'bottom' ? sideAttr : null
    const { popupAvailable } = computeSelectAvailableHeight(triggerEl.getBoundingClientRect(), window.innerHeight, side)
    contentEl.style.setProperty('--available-height', `${popupAvailable}px`)
    const listEl = listRef.current
    if (listEl) {
      const chrome = SELECT_POPUP_CHROME_Y + (searchable ? SELECT_SEARCH_BAR_HEIGHT : 0)
      const listAvailable = Math.max(0, popupAvailable - chrome)
      listEl.style.setProperty('--available-height', `${listAvailable}px`)
    }
  }, [searchable])

  useLayoutEffect(() => {
    if (!isOpen) return
    syncAvailableHeight()
    const contentEl = contentRef.current
    const mo =
      contentEl && typeof MutationObserver !== 'undefined'
        ? new MutationObserver(syncAvailableHeight)
        : null
    if (mo && contentEl) {
      mo.observe(contentEl, { attributes: true, attributeFilter: ['data-side'] })
    }
    window.addEventListener('resize', syncAvailableHeight, { passive: true })
    window.addEventListener('scroll', syncAvailableHeight, { capture: true, passive: true })
    return () => {
      mo?.disconnect()
      window.removeEventListener('resize', syncAvailableHeight)
      window.removeEventListener('scroll', syncAvailableHeight, { capture: true })
    }
  }, [isOpen, syncAvailableHeight])

  const filterOption = useCallback(
    (item: { value: unknown; label?: string }, query: string) =>
      turkishSelectMatches(item.label ?? String(item.value ?? ''), query),
    [],
  )

  const tr = isTurkishDocument()
  const resolvedSearchPlaceholder = searchPlaceholder ?? (tr ? 'Ara...' : 'Search...')
  const emptyMessage = tr ? 'Sonuç bulunamadı' : 'No results found'

  return (
    <Select
      {...controlled}
      {...initial}
      onOpenChange={(nextOpen) => setIsOpen(nextOpen)}
      onValueChange={(next: unknown) => onValueChange?.((next as string | null) ?? null)}
      filter={searchable ? filterOption : undefined}
      placeholder={placeholder}
      disabled={disabled}
      name={name}
    >
      <div className={`flex w-64 min-w-0 flex-col ${hideLabel ? 'gap-0' : 'gap-2'} ${className}`}>
        <SelectLabel className={hideLabel ? 'sr-only' : 'truncate text-sm font-medium text-neutral-900 dark:text-white'}>{label}</SelectLabel>
        <SelectTrigger
          ref={triggerRef}
          data-glass-host=""
          className={`flex ${sz.trigger} w-full min-w-0 cursor-pointer items-center justify-between rounded-full border border-black/10 bg-white/60 ${centered ? sz.padCenter : sz.padStart} font-medium whitespace-nowrap text-neutral-900 outline-none select-none focus-visible:ring-2 focus-visible:ring-[#3291FF] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-40 dark:border-white/15 dark:bg-white/10 dark:text-white data-[glass-tone=dark]:text-white data-[glass-tone=light]:text-neutral-900`}
        >
          <GlassPopupAnchor popup={popup} />
          {centered && <span aria-hidden className={`${sz.icon} shrink-0`} />}
          <span className={`min-w-0 flex-1 truncate whitespace-nowrap ${centered ? 'text-center' : 'text-left'}`}>
            <SelectValue />
          </span>
          <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={`${sz.icon} shrink-0 opacity-60`}>
            <path d="m6 9 6 6 6-6" />
          </svg>
        </SelectTrigger>
      </div>
      <SelectContent
        ref={contentRef}
        data-glass-popup=""
        data-glass-skip=""
        sideOffset={SELECT_SIDE_OFFSET}
        collisionPadding={SELECT_VIEWPORT_PADDING}
        className="flex w-max min-w-[max(var(--anchor-width,0px),240px)] max-w-[min(380px,92vw)] flex-col rounded-3xl p-1.5 text-[15px] text-neutral-900 outline-none data-[glass-tone=dark]:text-white data-[glass-tone=light]:text-neutral-900"
      >
        <GlassPopupSurface popup={popup} />
        {searchable && (
          <div
            data-glass-select-search=""
            style={{ opacity: 'var(--glass-out, 1)' } as CSSProperties}
            className="mb-1 flex shrink-0 items-center gap-2 rounded-2xl border border-black/10 bg-black/[0.04] px-3 py-1.5 dark:border-white/15 dark:bg-white/[0.08]"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="size-3.5 shrink-0 opacity-60"
            >
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.3-4.3" />
            </svg>
            <SelectInput
              aria-label={resolvedSearchPlaceholder}
              placeholder={resolvedSearchPlaceholder}
              className="w-full min-w-0 bg-transparent text-sm font-normal text-neutral-900 placeholder:text-neutral-500 outline-none dark:text-white dark:placeholder:text-neutral-400"
            />
          </div>
        )}
        <SelectList
          ref={listRef}
          className="max-h-[min(340px,var(--available-height,65vh))] overflow-y-auto rounded-[18px] outline-none"
        >
          {options.map((o, i) => (
            <SelectItem
              key={o.value}
              value={o.value}
              label={searchable ? extractOptionText(o.label, o.value) : undefined}
              disabled={o.disabled}
              style={{ '--glass-i': i } as CSSProperties}
              className="relative flex min-h-10 cursor-pointer items-center rounded-2xl px-3.5 py-2 leading-snug font-medium outline-none select-none [&[hidden]]:hidden data-[disabled]:cursor-not-allowed data-[disabled]:opacity-40 data-[highlighted]:bg-black/8 data-[selected]:font-semibold dark:data-[highlighted]:bg-white/12"
            >
              {o.label}
            </SelectItem>
          ))}
        </SelectList>
        {searchable && (
          <SelectEmpty>
            {(state) =>
              state.empty ? (
                <div
                  data-glass-select-empty=""
                  style={{ opacity: 'var(--glass-out, 1)' } as CSSProperties}
                  className="px-3.5 py-3 text-center text-sm text-neutral-500 dark:text-neutral-400"
                >
                  {emptyMessage}
                </div>
              ) : null
            }
          </SelectEmpty>
        )}
      </SelectContent>
    </Select>
  )
}

export default GlassSelect
