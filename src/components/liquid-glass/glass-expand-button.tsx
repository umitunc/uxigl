'use client'

import type { ButtonHTMLAttributes, ReactNode } from 'react'

import type { GlassTempo } from './engine'
import { GlassButtonGroup, GlassButtonGroupItem, type GlassButtonGroupSize } from './glass-button-group'

export type GlassExpandButtonTone = 'ink' | 'glass'

export type GlassExpandButtonProps = {
  /** Label revealed beside the icon on pointer hover or keyboard focus. */
  label: string
  /** Leading icon shown inside the resting circle (defaults to a left arrow). */
  icon?: ReactNode
  /** Pill size: `'sm'` (32px), `'md'` (44px resting circle, default), `'lg'` (48px). */
  size?: GlassButtonGroupSize
  /** Surface contrast: `'ink'` (high-contrast dark/light pill) or `'glass'` (clear frosted glass). */
  tone?: GlassExpandButtonTone
  /** Reveal transition tempo. Default `'quick'`. */
  tempo?: GlassTempo
  /** Extra classes applied to the outer GlassButtonGroup host. */
  className?: string
  /** Extra classes applied to the inner button item. */
  buttonClassName?: string
} & Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'className'>

const DEFAULT_ARROW = (
  <svg
    aria-hidden="true"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="m12 19-7-7 7-7" />
    <path d="M19 12H5" />
  </svg>
)

const toneClasses: Record<GlassExpandButtonTone, string> = {
  ink: 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-900',
  glass: '',
}

const itemSizeOverrides: Record<GlassButtonGroupSize, string> = {
  sm: '',
  md: 'h-9! min-w-9! text-[13.5px] [&_svg]:size-[17px]',
  lg: '',
}

/**
 * GlassExpandButton — circular liquid-glass icon button at rest that expands smoothly
 * along the horizontal axis on hover or focus-visible to reveal its action label.
 */
export function GlassExpandButton({
  label,
  icon = DEFAULT_ARROW,
  size = 'md',
  tone = 'ink',
  tempo = 'quick',
  disabled,
  className = '',
  buttonClassName = '',
  type = 'button',
  ...buttonProps
}: GlassExpandButtonProps) {
  return (
    <GlassButtonGroup
      size={size}
      material={tone === 'glass' ? 'clear' : 'tinted'}
      tempo={tempo}
      disabled={disabled}
      aria-label={buttonProps['aria-label'] ?? label}
      className={`${toneClasses[tone]} ${className}`.trim()}
    >
      <GlassButtonGroupItem
        type={type}
        reveal={label}
        disabled={disabled}
        className={`${itemSizeOverrides[size]} ${buttonClassName}`.trim()}
        {...buttonProps}
      >
        {icon}
      </GlassButtonGroupItem>
    </GlassButtonGroup>
  )
}

export default GlassExpandButton
