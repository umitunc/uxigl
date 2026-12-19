'use client'

// GlassTabs — a segmented control whose selection slides as a liquid glass lens.
//
//   const [view, setView] = useState('week')
//   <GlassTabs
//     aria-label="Range"
//     value={view}
//     onValueChange={setView}
//     options={[{ value: 'day', label: 'Day' }, { value: 'week', label: 'Week' }, { value: 'month', label: 'Month' }]}
//   />
//
// Behaviour comes from UI SDK's segmented control: a radiogroup with one tab stop, arrow
// keys that move the selection, and a hidden radio per option so `name` submits with a
// form. Needs @ui-sdk/core and @ui-sdk/react. Colours come from the classes below:
// change `highlightClassName` to recolour the lens. COPY VERBATIM. MIT.

import { SegmentedControl, SegmentedControlItem } from '@ui-sdk/react/segmented-control'
import type { ReactNode } from 'react'

import { GlassLayer } from './glass-layer'
import { GlassLens } from './glass-lens'

export type GlassTabOption<T extends string> = { value: T; label: ReactNode; icon?: ReactNode; 'aria-label'?: string }
export type GlassTabsAppearance = 'default' | 'glass'
export type GlassTabsActiveTone = 'neutral' | 'violet'

export type GlassTabsProps<T extends string> = {
  options: readonly GlassTabOption<T>[]
  value: T | null
  onValueChange: (value: T) => void
  'aria-label': string
  /** Side by side (default) or stacked. */
  orientation?: 'horizontal' | 'vertical'
  /** Submits the selected value under this name with the form around it. */
  name?: string
  size?: 'sm' | 'md' | 'lg'
  /** Resting rail finish: `default` (matte pill rail) or `glass` (always-on frosted specular glass rail). */
  appearance?: GlassTabsAppearance
  /** Active pill accent: `neutral` (default white/dark pill) or `violet` (deep fintech violet tinted glass pill). */
  activeTone?: GlassTabsActiveTone
  /** Classes of the selected (resting) pill; its background colour is the lens colour. */
  highlightClassName?: string
  className?: string
}

const sizes = {
  sm: 'h-7 px-3 text-xs gap-1.5 [&_svg]:size-3.5',
  md: 'h-8 px-3.5 text-[13px] gap-1.5 [&_svg]:size-4',
  lg: 'h-10 px-4 text-sm gap-2 [&_svg]:size-4',
}

// Outer corners concentric with the pill items (`item half-height + p-1`).
const stacked = {
  sm: 'rounded-[18px]',
  md: 'rounded-[20px]',
  lg: 'rounded-[24px]',
}

const trackAppearances: Record<GlassTabsAppearance, string> = {
  default: 'bg-black/[0.05] dark:bg-white/[0.08]',
  glass:
    'box-border border border-black/10 bg-white/65 backdrop-blur-md backdrop-saturate-150 shadow-[inset_0_1px_0_rgba(255,255,255,0.88),0_2px_10px_rgba(15,23,42,0.06)] dark:border-white/[0.16] dark:bg-white/[0.09] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_4px_14px_rgba(0,0,0,0.32)]',
}

const activeToneHighlights: Record<GlassTabsActiveTone, string> = {
  neutral: 'bg-white dark:bg-neutral-700',
  violet: 'bg-[#5B46E8]',
}

export function GlassTabs<T extends string>({
  options,
  value,
  onValueChange,
  orientation = 'horizontal',
  name,
  size = 'md',
  appearance = 'default',
  activeTone = 'neutral',
  highlightClassName,
  className = '',
  ...aria
}: GlassTabsProps<T>) {
  const vertical = orientation === 'vertical'
  const corners = /(^|\s)!?rounded-/.test(className) ? '' : vertical ? stacked[size] : 'rounded-full'
  const resolvedHighlight = highlightClassName ?? activeToneHighlights[activeTone]
  const isTintedActive = activeTone === 'violet'
  const selectedTextClasses = isTintedActive
    ? '!text-white [[data-glass-traveling]_&]:!text-neutral-700 dark:[[data-glass-traveling]_&]:!text-neutral-200'
    : '!text-neutral-900 dark:!text-white [[data-glass-traveling]_&]:!text-neutral-600 dark:[[data-glass-traveling]_&]:!text-neutral-300'
  const inactiveTextClasses =
    appearance === 'glass'
      ? 'text-neutral-700 hover:text-neutral-950 hover:bg-black/[0.04] dark:text-neutral-200 dark:hover:text-white dark:hover:bg-white/[0.08]'
      : 'text-neutral-600 hover:text-neutral-900 dark:text-neutral-300 dark:hover:text-white'
  return (
    <SegmentedControl<T>
      aria-label={aria['aria-label']}
      value={value}
      onValueChange={(next) => {
        if (next !== null) onValueChange(next)
      }}
      orientation={orientation}
      name={name}
      data-glass-host=""
      className={`relative isolate inline-flex box-border ${vertical ? 'flex-col items-stretch' : 'items-center'} gap-1 ${corners} ${appearance === 'glass' ? 'p-[5px]' : 'p-1'} ${trackAppearances[appearance]} ${className}`}
    >
      <GlassLens value={value} orientation={orientation} />
      {options.map((o) => {
        const selected = o.value === value
        return (
          <SegmentedControlItem
            key={o.value}
            value={o.value}
            aria-label={o['aria-label']}
            className={`relative inline-flex cursor-pointer items-center justify-center rounded-full font-semibold whitespace-nowrap transition-colors duration-200 outline-none [[data-glass-moving]_&]:transition-none select-none focus-visible:ring-2 focus-visible:ring-[#3291FF] [&_svg]:shrink-0 ${sizes[size]} ${
              selected ? selectedTextClasses : inactiveTextClasses
            }`}
          >
            {selected &&
              (isTintedActive ? (
                <span
                  aria-hidden
                  data-glass-highlight=""
                  data-glass-host=""
                  className={`pointer-events-none absolute inset-0 z-10 rounded-full [[data-glass-moving]_&]:opacity-0 ${resolvedHighlight}`}
                >
                  <GlassLayer material="tinted" pull={false} />
                </span>
              ) : (
                <span
                  aria-hidden
                  data-glass-highlight=""
                  className={`absolute inset-0 rounded-full [[data-glass-moving]_&]:opacity-0 ${resolvedHighlight}`}
                />
              ))}
            {o.icon && <span className="relative z-20 flex">{o.icon}</span>}
            {o.label !== undefined && o.label !== null && o.label !== '' && <span className="relative z-20">{o.label}</span>}
          </SegmentedControlItem>
        )
      })}
    </SegmentedControl>
  )
}

export default GlassTabs
