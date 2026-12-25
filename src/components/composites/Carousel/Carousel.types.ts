import type React from 'react';

export type CarouselMode = 'snap' | 'marquee';

export type CarouselVariant = 'glass' | 'tonal' | 'elevated' | 'outlined';

export interface CarouselSlideItem {
  id: string;
  title?: React.ReactNode;
  subtitle?: React.ReactNode;
  badge?: string;
  media?: React.ReactNode;
  content?: React.ReactNode;
}

export interface CarouselProps {
  /** Structured slide data items. Takes precedence over `children` when provided. */
  items?: CarouselSlideItem[];
  /** Custom slide elements rendered when `items` is omitted. */
  children?: React.ReactNode;
  /** Interaction mode: discrete `snap` slides or infinite `marquee` strip. */
  mode?: CarouselMode;
  /** Visual material surface variant. */
  variant?: CarouselVariant;
  /** Number of visible slides per viewport in `snap` mode. */
  slidesPerView?: 1 | 2 | 3;
  /** Gap between slides in pixels. */
  gap?: number;
  /** Whether prev/next navigation wraps around edges in `snap` mode. */
  loop?: boolean;
  /** Displays previous/next arrow controls. */
  showArrows?: boolean;
  /** Displays dot indicator controls in `snap` mode. */
  showDots?: boolean;
  /** Auto-advance interval in ms (`0` disables autoplay). */
  autoPlayMs?: number;
  /** Scroll velocity in pixels per second for `marquee` mode. */
  marqueeSpeedPxPerSec?: number;
  /** Controlled active slide index for `snap` mode. */
  activeIndex?: number;
  /** Called whenever the active slide index changes. */
  onSlideChange?: (index: number) => void;
  /** Accessible region label for the carousel. */
  ariaLabel?: string;
  className?: string;
  style?: React.CSSProperties;
}
