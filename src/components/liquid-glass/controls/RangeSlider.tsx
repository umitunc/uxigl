'use client'

// Behaviour (keyboard steps, the label, screen-reader gestures, the hidden input a form
// reads) comes from UI SDK's slider; the drag is the glass's own. Needs @ui-sdk/core and
// @ui-sdk/react.

import { scrubTo } from '@ui-sdk/core/number'
import { Field, FieldLabel } from '@ui-sdk/react/field'
import { Slider, SliderThumb, SliderTrack } from '@ui-sdk/react/slider'
import { useEffect, useRef, type PointerEvent } from 'react'

import { GlassCounter } from '../glass-counter'
import { drawTrack, scaleOptics } from './glass/draw'
import { PRESS, pressedLens, sliderOptics, stepSpring, saturate, type Spring } from './glass/physics'
import { glassTokens } from './glass/tokens'
import { useGlassCanvas } from './glass/useGlassCanvas'
import { Icon, type IconName } from './Icon'
import { useElementSize, useSyncedState, type Theme } from './shared'

export type RangeSliderProps = {
  value?: number
  onChange?: (value: number) => void
  min?: number
  max?: number
  step?: number
  label?: string
  'aria-label'?: string
  /** Submits the value with the form around it under this name. */
  name?: string
  theme?: Theme
  /** Colour of the filled part of the track: a hex, rgb() or named colour, not a CSS variable. Defaults to the kit's blue. */
  color?: string
  size?: 'sm' | 'md' | 'lg' | 'xl'
  startIcon?: IconName | 'none'
  endIcon?: IconName | 'none'
  showValue?: boolean
  /** At rest: 1 (default) = a flat white pill, 0 = clear glass. Held, it is always clear glass. */
  restFrost?: number
  /** Size of the lens while held: 1 (default) is the full lens, down to 0.57, where it is no taller than the thumb at rest. Its optics shrink with it. */
  lensScale?: number
  refraction?: number
  dispersion?: number
  rimIntensity?: number
  magnification?: number
  motionStretch?: number
  motionSmoothing?: number
  pressSpeed?: number
  pressBounce?: number
}

// The hero slider's design units (params.ts / engine.ts).
const TRACK = 32
const LENS = { w: 245, h: 120 }
const REST = { w: 132, h: 68 }
const PRESS_LEAD = 22
/** The smallest `lensScale`: a held lens as tall as the thumb at rest. Above 1 it would leave the canvas. */
const MIN_LENS = REST.h / LENS.h
const MARGIN = { x: 68, top: 74, bottom: 138 }
const DRAG_EMIT_INTERVAL_MS = 50
const trackHeights = { sm: 8, md: 12, lg: 18, xl: 26 }

export function RangeSlider({
  value = 50,
  onChange,
  min = 0,
  max = 100,
  step = 1,
  label,
  'aria-label': ariaLabel,
  name,
  theme,
  color,
  size = 'md',
  startIcon = 'none',
  endIcon = 'none',
  showValue = true,
  restFrost = 1,
  lensScale = 1,
  refraction = 37,
  dispersion = 0.12,
  rimIntensity = 0.55,
  magnification = 0,
  motionStretch = 3,
  motionSmoothing = 30,
  pressSpeed = PRESS.omega,
  pressBounce = 1 - PRESS.zeta,
}: RangeSliderProps) {
  const hasVisibleLabel = typeof label === 'string' && label.trim().length > 0
  const [current, setCurrent] = useSyncedState(value, onChange)
  const [areaRef, { width: areaW }] = useElementSize<HTMLDivElement>()

  const unit = trackHeights[size] / TRACK
  const length = Math.max(areaW / unit, 1)
  const areaH = REST.h * unit + 8
  const hitAreaH = Math.max(areaH, 36)
  const fraction = max > min ? saturate((current - min) / (max - min)) : 0

  const sim = useRef({
    value: { x: fraction, v: 0 } as Spring,
    press: { x: 0, v: 0 } as Spring,
    stretch: 0,
    pressed: false,
    isTouch: false,
    liveFraction: null as number | null,
  })
  // One pointer at a time (a second finger changes nothing). Cache track rect on pointerdown to avoid layout thrashing on every pointermove.
  const drag = useRef<{
    id: number
    startX: number
    startFraction: number
    before: number
    moved: boolean
    rectLeft: number
    rectWidth: number
  } | null>(null)
  const pendingValueRef = useRef<number | null>(null)
  const lastEmitAtRef = useRef<number>(0)
  const rafIdRef = useRef<number>(0)

  const flushPendingValue = () => {
    if (rafIdRef.current) {
      cancelAnimationFrame(rafIdRef.current)
      rafIdRef.current = 0
    }
    if (pendingValueRef.current !== null) {
      const next = pendingValueRef.current
      pendingValueRef.current = null
      lastEmitAtRef.current = performance.now()
      setCurrent(next)
    }
  }

  const tickPendingValue = () => {
    rafIdRef.current = 0
    if (pendingValueRef.current === null) return
    const now = performance.now()
    if (now - lastEmitAtRef.current >= DRAG_EMIT_INTERVAL_MS) {
      flushPendingValue()
      return
    }
    rafIdRef.current = requestAnimationFrame(tickPendingValue)
  }

  useEffect(() => {
    return () => {
      if (rafIdRef.current) {
        cancelAnimationFrame(rafIdRef.current)
        rafIdRef.current = 0
      }
    }
  }, [])

  const scale = Math.min(1, Math.max(MIN_LENS, lensScale)) || 1
  const full = { ...sliderOptics, refraction, dispersion, rimIntensity, magnification }
  // At 1 nothing is scaled: the lens and its optics are the ones the slider has always had.
  const optics = scale === 1 ? full : scaleOptics(full, scale)
  const held = scale === 1 ? LENS : { w: LENS.w * scale, h: LENS.h * scale }

  const glassCenter = () => {
    const s = sim.current
    const lens = pressedLens(s.press.x, REST, held, restFrost, optics)
    const pc = saturate(s.press.x)
    const inset = lens.hx * (1 - 0.44 * pc)
    const lead = s.pressed && s.isTouch ? 0 : PRESS_LEAD * scale * pc
    // The plain CSS thumb has no springs: it stands where the value is.
    if (failed) return { lens, x: Math.min(length - REST.w / 2, Math.max(REST.w / 2, fraction * length)) }
    return { lens, x: Math.min(length - inset, Math.max(inset, s.value.x * length - lead)) }
  }

  const { canvasRef, failed, invalidate, isPerfMode } = useGlassCanvas({
    width: areaW + MARGIN.x * 2 * unit,
    height: (MARGIN.top + MARGIN.bottom) * unit,
    unit,
    cursorLight: true,
    usesForeground: false,
    step(dt, reduced) {
      const s = sim.current
      const targetFraction = s.liveFraction ?? fraction
      const pressTarget = s.pressed ? 1 : 0
      if (reduced) {
        s.value = { x: targetFraction, v: 0 }
        s.press = { x: pressTarget, v: 0 }
        s.stretch = 0
        return false
      }
      const omega = s.pressed && s.isTouch ? 95 : Math.max(motionSmoothing, 0.01)
      const moving = stepSpring(s.value, targetFraction, omega, 1, dt)
      // Velocity-driven squash & stretch
      const speed = s.value.v * length
      const stretch = Math.max(-0.04, Math.min(0.04, speed * 3e-5 * motionStretch))
      s.stretch += (stretch - s.stretch) * Math.min(1, dt * 18)
      const zeta = Math.min(1, Math.max(0.05, 1 - pressBounce))
      const pressing = stepSpring(s.press, pressTarget, Math.max(pressSpeed, 0.01), zeta, dt)
      return moving || pressing || Math.abs(s.stretch) > 1e-4
    },
    draw(bg, _fg, tokens) {
      const s = sim.current
      drawTrack(bg, {
        x: MARGIN.x * unit,
        y: MARGIN.top * unit,
        length: areaW,
        height: TRACK * unit,
        fillEnd: (MARGIN.x + s.value.x * length) * unit,
        track: tokens.track,
        accent: color ?? tokens.accent,
      })
      const { lens, x } = glassCenter()
      return {
        ...lens,
        x: MARGIN.x + x,
        y: MARGIN.top,
        stretchX: 1 + Math.abs(s.stretch),
        stretchY: 1 - Math.abs(s.stretch) * 0.45,
        shiftX: s.stretch * -60,
        // The resting thumb is a white pill in both themes; it turns to glass only while held.
        frostCenter: '#ffffff',
        frostEdge: '#e9ebef',
      }
    },
  }, { autoInvalidate: false })

  useEffect(() => {
    invalidate()
  }, [
    invalidate,
    fraction,
    areaW,
    unit,
    theme,
    color,
    restFrost,
    scale,
    refraction,
    dispersion,
    rimIntensity,
    magnification,
  ])

  const scheduleValue = (f: number) => {
    const clamped = saturate(f)
    sim.current.liveFraction = clamped
    const raw = min + clamped * (max - min)
    pendingValueRef.current = scrubTo(raw, { min, max, step }).value
    invalidate()
    if (!rafIdRef.current) {
      rafIdRef.current = requestAnimationFrame(tickPendingValue)
    }
  }

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 || drag.current) return
    e.currentTarget.setPointerCapture?.(e.pointerId)
    const rect = e.currentTarget.getBoundingClientRect()
    const width = Math.max(rect.width || areaW, 1)
    sim.current.pressed = true
    sim.current.isTouch = e.pointerType === 'touch'
    const x = e.clientX - rect.left
    const { lens, x: gx } = glassCenter()
    let start = fraction
    // Clicked the track rather than the glass: jump there, then drag relative to it.
    if (Math.abs(x / unit - gx) > lens.hx + 8) {
      start = saturate(x / width)
      sim.current.liveFraction = start
      const raw = min + start * (max - min)
      setCurrent(scrubTo(raw, { min, max, step }).value)
    } else {
      sim.current.liveFraction = start
    }
    invalidate()
    drag.current = {
      id: e.pointerId,
      startX: x,
      startFraction: start,
      before: current,
      moved: false,
      rectLeft: rect.left,
      rectWidth: width,
    }
    e.preventDefault()
  }
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current
    if (!d || e.pointerId !== d.id) return
    const dx = e.clientX - d.rectLeft - d.startX
    if (Math.abs(dx) > 3) d.moved = true
    scheduleValue(d.startFraction + dx / d.rectWidth)
  }
  const onPointerUp = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current
    if (d && e.pointerId !== d.id) return
    if (d && e.type === 'pointercancel' && !d.moved) {
      pendingValueRef.current = null
      if (rafIdRef.current) {
        cancelAnimationFrame(rafIdRef.current)
        rafIdRef.current = 0
      }
      setCurrent(d.before)
    } else {
      flushPendingValue()
    }
    drag.current = null
    sim.current.pressed = false
    sim.current.isTouch = false
    sim.current.liveFraction = null
    invalidate()
  }

  return (
    <Field data-theme={theme} className="flex w-full max-w-md flex-col gap-2">
      {(hasVisibleLabel || showValue) && (
        <div className="flex items-center justify-between px-1 text-[13px] font-medium">
          {hasVisibleLabel && <FieldLabel className="text-neutral-900 dark:text-white">{label}</FieldLabel>}
          {showValue && (
            <GlassCounter
              value={current}
              format={{ maximumFractionDigits: 20 }}
              follow
              className={`text-neutral-500 ${hasVisibleLabel ? '' : 'ml-auto'}`}
            />
          )}
        </div>
      )}
      <Slider
        value={current}
        onValueChange={(next) => setCurrent(next as number)}
        min={min}
        max={max}
        step={step}
        largeStep={(max - min) / 10}
        name={name}
        className="flex items-center gap-4 text-neutral-500"
      >
        {startIcon !== 'none' && <Icon name={startIcon} size={Math.max(14, trackHeights[size] + 4)} className="relative z-10" />}
        <SliderTrack
          ref={areaRef}
          data-glass-off={isPerfMode ? '' : undefined}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          className="relative flex-1 cursor-grab touch-none [-webkit-tap-highlight-color:transparent] rounded-full select-none active:cursor-grabbing has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-4 has-[:focus-visible]:outline-[#3291FF]"
          style={{ height: hitAreaH, touchAction: 'none' }}
        >
          {!failed && (
            <canvas
              ref={canvasRef}
              aria-hidden="true"
              className="pointer-events-none absolute"
              style={{
                left: -MARGIN.x * unit,
                top: hitAreaH / 2 - MARGIN.top * unit,
                width: areaW + MARGIN.x * 2 * unit,
                height: (MARGIN.top + MARGIN.bottom) * unit,
              }}
            />
          )}
          {/* Without WebGL2 or in Performance Mode: the same track and thumb in plain CSS. */}
          {failed && (
            <span aria-hidden="true" className="pointer-events-none absolute inset-0">
              <span className="absolute inset-x-0 top-1/2 -translate-y-1/2 overflow-hidden rounded-full bg-[#c6c5c9] dark:bg-[#34353b]" style={{ height: TRACK * unit }}>
                <span className="absolute inset-y-0 left-0 rounded-full" style={{ width: `${fraction * 100}%`, background: color ?? glassTokens.light.accent }} />
              </span>
              <span
                className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-black/10 bg-white"
                style={{ left: `clamp(${(REST.w * unit) / 2}px, ${fraction * 100}%, calc(100% - ${(REST.w * unit) / 2}px))`, width: REST.w * unit, height: REST.h * unit }}
              />
            </span>
          )}
          {/* The thumb carries the input that takes focus; the canvas draws the glass. */}
          <SliderThumb aria-label={ariaLabel} className="pointer-events-none size-px" />
        </SliderTrack>
        {endIcon !== 'none' && <Icon name={endIcon} size={Math.max(14, trackHeights[size] + 4)} className="relative z-10" />}
      </Slider>
    </Field>
  )
}

export default RangeSlider
