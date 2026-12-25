import type { TooltipPlacement } from './Tooltip.types';

export type TooltipSide = 'top' | 'bottom' | 'left' | 'right';
export type TooltipAlign = 'center' | 'start' | 'end';

export interface RectLike {
  left: number;
  top: number;
  right: number;
  bottom: number;
  width: number;
  height: number;
}

export interface ViewportSize {
  width: number;
  height: number;
}

export interface ComputeTooltipPositionInput {
  triggerRect: RectLike;
  tooltipRect: { width: number; height: number };
  preferredPlacement: TooltipPlacement;
  viewport: ViewportSize;
  offset?: number;
  viewportPadding?: number;
}

export interface ComputedTooltipPosition {
  left: number;
  top: number;
  placement: TooltipPlacement;
  side: TooltipSide;
  /** Offset in px along the cross-axis so the directional arrow tracks the trigger center after clamping. */
  arrowOffset: number;
}

const DEFAULT_OFFSET = 9;
const DEFAULT_VIEWPORT_PADDING = 8;
const ARROW_HALF = 4;
const ARROW_EDGE_INSET = 10;

function parsePlacement(placement: TooltipPlacement): { side: TooltipSide; align: TooltipAlign } {
  const [sidePart, alignPart] = placement.split('-') as [TooltipSide, TooltipAlign | undefined];
  return {
    side: sidePart,
    align: alignPart ?? 'center',
  };
}

function formatPlacement(side: TooltipSide, align: TooltipAlign): TooltipPlacement {
  return (align === 'center' ? side : `${side}-${align}`) as TooltipPlacement;
}

function clamp(value: number, min: number, max: number): number {
  if (max < min) return min;
  return Math.min(Math.max(value, min), max);
}

/**
 * Pure, DOM-independent tooltip positioning calculator with automatic viewport flip,
 * edge clamping, and trigger-centered arrow tracking.
 */
export function computeTooltipPosition({
  triggerRect,
  tooltipRect,
  preferredPlacement,
  viewport,
  offset = DEFAULT_OFFSET,
  viewportPadding = DEFAULT_VIEWPORT_PADDING,
}: ComputeTooltipPositionInput): ComputedTooltipPosition {
  const { side: preferredSide, align } = parsePlacement(preferredPlacement);
  const hasMeasurement = tooltipRect.width > 0 || tooltipRect.height > 0;

  const spaceTop = triggerRect.top - offset - viewportPadding;
  const spaceBottom = viewport.height - triggerRect.bottom - offset - viewportPadding;
  const spaceLeft = triggerRect.left - offset - viewportPadding;
  const spaceRight = viewport.width - triggerRect.right - offset - viewportPadding;

  let side: TooltipSide = preferredSide;
  if (hasMeasurement) {
    if (side === 'top' && tooltipRect.height > spaceTop && (spaceBottom >= tooltipRect.height || spaceBottom > spaceTop)) {
      side = 'bottom';
    } else if (side === 'bottom' && tooltipRect.height > spaceBottom && (spaceTop >= tooltipRect.height || spaceTop > spaceBottom)) {
      side = 'top';
    } else if (side === 'left' && tooltipRect.width > spaceLeft && (spaceRight >= tooltipRect.width || spaceRight > spaceLeft)) {
      side = 'right';
    } else if (side === 'right' && tooltipRect.width > spaceRight && (spaceLeft >= tooltipRect.width || spaceLeft > spaceRight)) {
      side = 'left';
    }
  }

  let rawLeft = 0;
  let rawTop = 0;

  if (side === 'top' || side === 'bottom') {
    rawTop =
      side === 'top'
        ? triggerRect.top - tooltipRect.height - offset
        : triggerRect.bottom + offset;

    if (align === 'start') {
      rawLeft = triggerRect.left;
    } else if (align === 'end') {
      rawLeft = triggerRect.right - tooltipRect.width;
    } else {
      rawLeft = triggerRect.left + (triggerRect.width - tooltipRect.width) / 2;
    }
  } else {
    rawLeft =
      side === 'left'
        ? triggerRect.left - tooltipRect.width - offset
        : triggerRect.right + offset;

    if (align === 'start') {
      rawTop = triggerRect.top;
    } else if (align === 'end') {
      rawTop = triggerRect.bottom - tooltipRect.height;
    } else {
      rawTop = triggerRect.top + (triggerRect.height - tooltipRect.height) / 2;
    }
  }

  const maxLeft = Math.max(viewportPadding, viewport.width - tooltipRect.width - viewportPadding);
  const maxTop = Math.max(viewportPadding, viewport.height - tooltipRect.height - viewportPadding);
  const left = Math.round(clamp(rawLeft, viewportPadding, maxLeft));
  const top = Math.round(clamp(rawTop, viewportPadding, maxTop));

  let arrowOffset: number;
  if (side === 'top' || side === 'bottom') {
    const triggerCenterX = triggerRect.left + triggerRect.width / 2;
    const rawArrowX = triggerCenterX - left - ARROW_HALF;
    const maxArrowX = Math.max(ARROW_EDGE_INSET, tooltipRect.width - ARROW_EDGE_INSET - ARROW_HALF * 2);
    arrowOffset = tooltipRect.width > 0 ? Math.round(clamp(rawArrowX, ARROW_EDGE_INSET, maxArrowX)) : 12;
  } else {
    const triggerCenterY = triggerRect.top + triggerRect.height / 2;
    const rawArrowY = triggerCenterY - top - ARROW_HALF;
    const maxArrowY = Math.max(ARROW_EDGE_INSET, tooltipRect.height - ARROW_EDGE_INSET - ARROW_HALF * 2);
    arrowOffset = tooltipRect.height > 0 ? Math.round(clamp(rawArrowY, ARROW_EDGE_INSET, maxArrowY)) : 10;
  }

  return {
    left,
    top,
    placement: formatPlacement(side, align),
    side,
    arrowOffset,
  };
}
