import React, { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { TooltipProps } from './Tooltip.types';
import { computeTooltipPosition, type ComputedTooltipPosition } from './tooltipPosition';

interface PortalThemeScope {
  dataTheme: string | null;
  darkClass: boolean;
  lightClass: boolean;
}

const EMPTY_THEME_SCOPE: PortalThemeScope = {
  dataTheme: null,
  darkClass: false,
  lightClass: false,
};

function resolveThemeScope(el: Element | null): PortalThemeScope {
  const scoped = el?.closest('[data-theme], .dark, .light') ?? null;
  if (!scoped) return EMPTY_THEME_SCOPE;
  return {
    dataTheme: scoped.getAttribute('data-theme'),
    darkClass: scoped.classList.contains('dark'),
    lightClass: scoped.classList.contains('light'),
  };
}

/**
 * ============================================================================
 * uxiGL PRIMITIVE — TOOLTIP
 * ============================================================================
 * 12-direction translucent tooltip rendered via React Portal with automatic
 * viewport flip/clamping so scroll/overflow containers never clip or jitter.
 */
export const Tooltip: React.FC<TooltipProps> = ({
  id,
  className = '',
  style,
  content,
  title,
  icon,
  badge,
  shortcut,
  footer,
  media,
  placement = 'top',
  variant = 'default',
  size = 'md',
  arrow = true,
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  openDelay = 0,
  closeDelay = 0,
  interactive = false,
  maxWidth,
  disabled = false,
  children,
}) => {
  const generatedId = useId();
  const tooltipId = id ? `${id}-tooltip` : `uxu-tooltip-${generatedId}`;
  const isControlled = controlledOpen !== undefined;
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const openTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const triggerRef = useRef<HTMLSpanElement>(null);
  const tooltipRef = useRef<HTMLSpanElement>(null);

  const [coords, setCoords] = useState<ComputedTooltipPosition | null>(null);
  const [themeScope, setThemeScope] = useState<PortalThemeScope>(EMPTY_THEME_SCOPE);

  const isVisible = !disabled && (isControlled ? controlledOpen : internalOpen);
  const isRich = Boolean(title || icon || badge || footer || media);

  const clearTimers = useCallback(() => {
    if (openTimerRef.current) {
      clearTimeout(openTimerRef.current);
      openTimerRef.current = null;
    }
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  useEffect(() => clearTimers, [clearTimers]);

  const setOpen = useCallback(
    (next: boolean) => {
      if (!isControlled) setInternalOpen(next);
      onOpenChange?.(next);
    },
    [isControlled, onOpenChange]
  );

  const handleOpen = useCallback(() => {
    if (disabled) return;
    clearTimers();
    if (openDelay > 0) {
      openTimerRef.current = setTimeout(() => setOpen(true), openDelay);
    } else {
      setOpen(true);
    }
  }, [clearTimers, disabled, openDelay, setOpen]);

  const handleClose = useCallback(() => {
    clearTimers();
    if (closeDelay > 0) {
      closeTimerRef.current = setTimeout(() => setOpen(false), closeDelay);
    } else {
      setOpen(false);
    }
  }, [clearTimers, closeDelay, setOpen]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Escape' && isVisible) {
        clearTimers();
        setOpen(false);
      }
    },
    [clearTimers, isVisible, setOpen]
  );

  const updatePosition = useCallback(() => {
    const triggerEl = triggerRef.current;
    const tooltipEl = tooltipRef.current;
    if (!triggerEl || !tooltipEl || typeof window === 'undefined') return;

    const triggerRect = triggerEl.getBoundingClientRect();
    const hasTriggerBox = triggerRect.width > 0 || triggerRect.height > 0;
    if (
      hasTriggerBox &&
      (triggerRect.bottom < 0 ||
        triggerRect.top > window.innerHeight ||
        triggerRect.right < 0 ||
        triggerRect.left > window.innerWidth)
    ) {
      clearTimers();
      setOpen(false);
      return;
    }

    const tooltipRect = tooltipEl.getBoundingClientRect();
    const next = computeTooltipPosition({
      triggerRect,
      tooltipRect: { width: tooltipRect.width, height: tooltipRect.height },
      preferredPlacement: placement,
      viewport: { width: window.innerWidth, height: window.innerHeight },
      offset: 9,
      viewportPadding: 8,
    });

    setCoords((prev) =>
      prev &&
      prev.left === next.left &&
      prev.top === next.top &&
      prev.placement === next.placement &&
      prev.arrowOffset === next.arrowOffset
        ? prev
        : next
    );
  }, [clearTimers, placement, setOpen]);

  useLayoutEffect(() => {
    if (!isVisible) {
      setCoords(null);
      return;
    }
    setThemeScope(resolveThemeScope(triggerRef.current));
    updatePosition();

    const rafId =
      typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function'
        ? window.requestAnimationFrame(updatePosition)
        : 0;

    window.addEventListener('resize', updatePosition, { passive: true });
    window.addEventListener('scroll', updatePosition, { capture: true, passive: true });

    return () => {
      if (rafId && typeof window !== 'undefined' && typeof window.cancelAnimationFrame === 'function') {
        window.cancelAnimationFrame(rafId);
      }
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, { capture: true });
    };
  }, [isVisible, updatePosition, content, title]);

  const resolvedPlacement = coords?.placement ?? placement;
  const bubbleStyle: React.CSSProperties = {
    position: 'fixed',
    left: coords ? `${coords.left}px` : '0px',
    top: coords ? `${coords.top}px` : '0px',
    visibility: coords ? 'visible' : 'hidden',
    ...(coords
      ? ({ '--uxu-tt-arrow-offset': `${coords.arrowOffset}px` } as React.CSSProperties)
      : undefined),
    ...(maxWidth
      ? { maxWidth: typeof maxWidth === 'number' ? `${maxWidth}px` : maxWidth }
      : undefined),
  };

  const tooltipBubble = isVisible ? (
    <span
      ref={tooltipRef}
      id={tooltipId}
      role="tooltip"
      data-theme={themeScope.dataTheme ?? undefined}
      style={bubbleStyle}
      onMouseEnter={interactive ? handleOpen : undefined}
      onMouseLeave={interactive ? handleClose : undefined}
      className={[
        'uxu-tooltip',
        'uxu-tooltip--portaled',
        `uxu-tooltip--${resolvedPlacement}`,
        `uxu-tooltip--variant-${variant}`,
        `uxu-tooltip--size-${size}`,
        isRich ? 'uxu-tooltip--rich' : '',
        arrow ? 'uxu-tooltip--with-arrow' : '',
        interactive ? 'uxu-tooltip--interactive' : '',
        themeScope.darkClass ? 'dark' : '',
        themeScope.lightClass ? 'light' : '',
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {media && <span className="uxu-tooltip__media">{media}</span>}

      {isRich ? (
        <span className="uxu-tooltip__rich-body">
          {(icon || title || badge || shortcut) && (
            <span className="uxu-tooltip__header">
              {icon && (
                <span className="uxu-tooltip__icon" aria-hidden="true">
                  {icon}
                </span>
              )}
              {title && <span className="uxu-tooltip__title">{title}</span>}
              {badge && <span className="uxu-tooltip__badge">{badge}</span>}
              {shortcut && <kbd className="uxu-tooltip__kbd">{shortcut}</kbd>}
            </span>
          )}
          <span className="uxu-tooltip__text uxu-tooltip__description">
            {content}
          </span>
          {footer && <span className="uxu-tooltip__footer">{footer}</span>}
        </span>
      ) : (
        <>
          <span className="uxu-tooltip__text">{content}</span>
          {shortcut && <kbd className="uxu-tooltip__kbd">{shortcut}</kbd>}
        </>
      )}

      {arrow && <span className="uxu-tooltip__arrow" aria-hidden="true" />}
    </span>
  ) : null;

  return (
    <span
      id={id}
      className={`uxu-tooltip-wrapper ${className}`.trim()}
      style={style}
      onMouseEnter={handleOpen}
      onMouseLeave={handleClose}
      onFocus={handleOpen}
      onBlur={handleClose}
      onKeyDown={handleKeyDown}
    >
      <span
        ref={triggerRef}
        className="uxu-tooltip-trigger"
        aria-describedby={isVisible ? tooltipId : undefined}
      >
        {children}
      </span>

      {tooltipBubble && typeof document !== 'undefined'
        ? createPortal(tooltipBubble, document.body)
        : null}
    </span>
  );
};
