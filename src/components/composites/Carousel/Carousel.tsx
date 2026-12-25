import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useInfiniteMarquee } from '../../../hooks/useInfiniteMarquee';
import type { CarouselProps, CarouselSlideItem } from './Carousel.types';

const MARQUEE_COPIES = [0, 1, 2] as const;

function resolveNextIndex(current: number, delta: number, maxIndex: number, loop: boolean): number {
  if (maxIndex <= 0) return 0;
  const candidate = current + delta;
  return loop ? (candidate + (maxIndex + 1)) % (maxIndex + 1) : Math.max(0, Math.min(maxIndex, candidate));
}

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

function renderSlideCard(item: CarouselSlideItem, variant: NonNullable<CarouselProps['variant']>): React.ReactNode {
  const hasBody = Boolean(item.badge || item.title || item.subtitle || item.content);
  return (
    <article className={`uxu-carousel__card uxu-carousel__card--${variant}`}>
      {item.media && <div className="uxu-carousel__media">{item.media}</div>}
      {hasBody && (
        <div className="uxu-carousel__body">
          {item.badge && <span className="uxu-carousel__badge">{item.badge}</span>}
          {item.title && <h3 className="uxu-carousel__title">{item.title}</h3>}
          {item.subtitle && <p className="uxu-carousel__subtitle">{item.subtitle}</p>}
          {item.content && <div className="uxu-carousel__content">{item.content}</div>}
        </div>
      )}
    </article>
  );
}

export const Carousel: React.FC<CarouselProps> = ({
  items,
  children,
  mode = 'snap',
  variant = 'glass',
  slidesPerView = 1,
  gap = 16,
  loop = true,
  showArrows = true,
  showDots = true,
  autoPlayMs = 0,
  marqueeSpeedPxPerSec = 36,
  activeIndex: controlledIndex,
  onSlideChange,
  ariaLabel = 'Carousel',
  className = '',
  style,
}) => {
  const childSlides = useMemo(
    () => (items && items.length > 0 ? [] : React.Children.toArray(children)),
    [items, children]
  );
  const slideCount = items && items.length > 0 ? items.length : childSlides.length;
  const maxIndex = Math.max(0, slideCount - slidesPerView);
  const isControlled = controlledIndex !== undefined;
  const [uncontrolledIndex, setUncontrolledIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const activeIndex = Math.max(0, Math.min(maxIndex, isControlled ? controlledIndex : uncontrolledIndex));
  const marquee = useInfiniteMarquee({ speedPxPerSec: marqueeSpeedPxPerSec });

  const goToIndex = useCallback(
    (next: number) => {
      const clamped = Math.max(0, Math.min(maxIndex, next));
      if (!isControlled) setUncontrolledIndex(clamped);
      onSlideChange?.(clamped);
    },
    [isControlled, maxIndex, onSlideChange]
  );

  const handleStep = useCallback(
    (delta: number) => {
      if (mode === 'marquee') {
        marquee.stepBy(delta * 320);
        return;
      }
      goToIndex(resolveNextIndex(activeIndex, delta, maxIndex, loop));
    },
    [activeIndex, goToIndex, loop, marquee, maxIndex, mode]
  );

  useEffect(() => {
    if (mode !== 'snap' || autoPlayMs <= 0 || isPaused || maxIndex <= 0 || prefersReducedMotion()) {
      return;
    }
    const timerId = window.setInterval(() => {
      goToIndex(resolveNextIndex(activeIndex, 1, maxIndex, loop));
    }, autoPlayMs);
    return () => window.clearInterval(timerId);
  }, [activeIndex, autoPlayMs, goToIndex, isPaused, loop, maxIndex, mode]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      handleStep(-1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      handleStep(1);
    }
  };

  const handleBlur = (e: React.FocusEvent<HTMLElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setIsPaused(false);
  };

  const slideNodes = useMemo(() => {
    if (items && items.length > 0) {
      return items.map((item) => ({ key: item.id, node: renderSlideCard(item, variant) }));
    }
    return childSlides.map((child, idx) => ({
      key: React.isValidElement(child) && child.key != null ? String(child.key) : `slide-${idx}`,
      node: child,
    }));
  }, [childSlides, items, variant]);

  const rootClasses = ['uxu-carousel', `uxu-carousel--${mode}`, `uxu-carousel--${variant}`, className]
    .filter(Boolean)
    .join(' ');
  const cssVars = {
    '--uxu-carousel-gap': `${gap}px`,
    '--uxu-carousel-per-view': String(slidesPerView),
    ...style,
  } as React.CSSProperties;
  const canPrev = mode === 'marquee' || loop || activeIndex > 0;
  const canNext = mode === 'marquee' || loop || activeIndex < maxIndex;

  return (
    <section
      ref={mode === 'marquee' ? marquee.sectionRef : undefined}
      role="region"
      aria-roledescription="carousel"
      aria-label={ariaLabel}
      tabIndex={0}
      className={rootClasses}
      style={cssVars}
      onKeyDown={handleKeyDown}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={handleBlur}
    >
      <div className="uxu-carousel__stage">
        {showArrows && slideCount > 1 && (
          <button
            type="button"
            className="uxu-carousel__arrow uxu-carousel__arrow--prev"
            aria-label="Previous slide"
            disabled={!canPrev}
            onClick={() => handleStep(-1)}
          >
            <ChevronLeft size={18} aria-hidden="true" />
          </button>
        )}

        {mode === 'marquee' ? (
          <div
            ref={marquee.viewportRef}
            className={`uxu-carousel__marquee-viewport${marquee.isDragging ? ' uxu-carousel__marquee-viewport--dragging' : ''}`}
            {...marquee.viewportHandlers}
          >
            <div className="uxu-carousel__marquee-rail">
              {MARQUEE_COPIES.map((copyIdx) => {
                const isClone = copyIdx !== 1;
                return (
                  <div
                    key={copyIdx}
                    ref={copyIdx === 0 ? marquee.firstSetRef : undefined}
                    className="uxu-carousel__marquee-set"
                    aria-hidden={isClone ? 'true' : undefined}
                  >
                    {slideNodes.map((slide) => (
                      <div key={`${copyIdx}-${slide.key}`} className="uxu-carousel__marquee-item" tabIndex={isClone ? -1 : undefined}>
                        {slide.node}
                      </div>
                    ))}
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="uxu-carousel__viewport">
            <div
              className="uxu-carousel__track"
              style={{ transform: `translate3d(calc(-${activeIndex} * ((100% + ${gap}px) / ${slidesPerView})), 0, 0)` }}
            >
              {slideNodes.map((slide, idx) => (
                <div
                  key={slide.key}
                  role="group"
                  aria-roledescription="slide"
                  aria-label={`Slide ${idx + 1} of ${slideCount}`}
                  className="uxu-carousel__slide"
                >
                  {slide.node}
                </div>
              ))}
            </div>
          </div>
        )}

        {showArrows && slideCount > 1 && (
          <button
            type="button"
            className="uxu-carousel__arrow uxu-carousel__arrow--next"
            aria-label="Next slide"
            disabled={!canNext}
            onClick={() => handleStep(1)}
          >
            <ChevronRight size={18} aria-hidden="true" />
          </button>
        )}
      </div>

      {mode === 'snap' && showDots && maxIndex > 0 && (
        <div className="uxu-carousel__dots" role="group" aria-label="Slide indicators">
          {Array.from({ length: maxIndex + 1 }, (_, idx) => (
            <button
              key={idx}
              type="button"
              className={`uxu-carousel__dot${idx === activeIndex ? ' uxu-carousel__dot--active' : ''}`}
              aria-label={`Go to slide ${idx + 1}`}
              aria-current={idx === activeIndex ? 'true' : undefined}
              onClick={() => goToIndex(idx)}
            />
          ))}
        </div>
      )}
    </section>
  );
};
