// @vitest-environment jsdom
import { describe, it, expect, afterEach, vi } from 'vitest';
import React from 'react';
import { render, screen, cleanup, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import { Carousel, type CarouselSlideItem } from '../../src/components/composites/Carousel';

const SAMPLE_ITEMS: CarouselSlideItem[] = [
  { id: 's1', badge: 'One', title: 'Slide One', subtitle: 'First description' },
  { id: 's2', badge: 'Two', title: 'Slide Two', subtitle: 'Second description' },
  { id: 's3', badge: 'Three', title: 'Slide Three', subtitle: 'Third description' },
];

describe('Carousel', () => {
  afterEach(() => {
    cleanup();
  });

  it('renders snap mode slides with accessible region semantics', () => {
    render(<Carousel items={SAMPLE_ITEMS} ariaLabel="Showcase slides" />);

    const region = screen.getByRole('region', { name: 'Showcase slides' });
    expect(region).toHaveAttribute('aria-roledescription', 'carousel');
    expect(screen.getByText('Slide One')).toBeInTheDocument();
    expect(screen.getByText('Slide Two')).toBeInTheDocument();
    expect(screen.getByText('Slide Three')).toBeInTheDocument();
  });

  it('navigates with prev/next buttons and wraps when loop is enabled', () => {
    const onSlideChange = vi.fn();
    render(
      <Carousel
        items={SAMPLE_ITEMS}
        loop
        onSlideChange={onSlideChange}
      />
    );

    const prevBtn = screen.getByRole('button', { name: 'Previous slide' });
    const nextBtn = screen.getByRole('button', { name: 'Next slide' });

    fireEvent.click(prevBtn);
    expect(onSlideChange).toHaveBeenLastCalledWith(2);

    fireEvent.click(nextBtn);
    expect(onSlideChange).toHaveBeenLastCalledWith(0);

    fireEvent.click(nextBtn);
    expect(onSlideChange).toHaveBeenLastCalledWith(1);
  });

  it('disables edge arrow buttons when loop is false', () => {
    render(<Carousel items={SAMPLE_ITEMS} loop={false} />);

    const prevBtn = screen.getByRole('button', { name: 'Previous slide' });
    const nextBtn = screen.getByRole('button', { name: 'Next slide' });

    expect(prevBtn).toBeDisabled();
    expect(nextBtn).not.toBeDisabled();

    fireEvent.click(nextBtn);
    fireEvent.click(nextBtn);
    expect(nextBtn).toBeDisabled();
    expect(prevBtn).not.toBeDisabled();
  });

  it('switches active slide via indicator dots and keyboard arrows', () => {
    const onSlideChange = vi.fn();
    render(
      <Carousel
        items={SAMPLE_ITEMS}
        ariaLabel="Keyboard carousel"
        onSlideChange={onSlideChange}
      />
    );

    const dot3 = screen.getByRole('button', { name: 'Go to slide 3' });
    fireEvent.click(dot3);
    expect(onSlideChange).toHaveBeenLastCalledWith(2);
    expect(dot3).toHaveAttribute('aria-current', 'true');

    const region = screen.getByRole('region', { name: 'Keyboard carousel' });
    fireEvent.keyDown(region, { key: 'ArrowLeft' });
    expect(onSlideChange).toHaveBeenLastCalledWith(1);

    fireEvent.keyDown(region, { key: 'ArrowRight' });
    expect(onSlideChange).toHaveBeenLastCalledWith(2);
  });

  it('renders 3 marquee copies with clones marked aria-hidden="true"', () => {
    const { container } = render(
      <Carousel
        items={SAMPLE_ITEMS}
        mode="marquee"
        marqueeSpeedPxPerSec={40}
        ariaLabel="Marquee strip"
      />
    );

    const sets = container.querySelectorAll('.uxu-carousel__marquee-set');
    expect(sets).toHaveLength(3);

    const hiddenSets = container.querySelectorAll('.uxu-carousel__marquee-set[aria-hidden="true"]');
    expect(hiddenSets).toHaveLength(2);

    // Middle set (index 1) should remain exposed to assistive tech
    expect(sets[0]).toHaveAttribute('aria-hidden', 'true');
    expect(sets[1]).not.toHaveAttribute('aria-hidden');
    expect(sets[2]).toHaveAttribute('aria-hidden', 'true');

    const visibleCloneItem = sets[0].querySelector('.uxu-carousel__marquee-item');
    const primaryItem = sets[1].querySelector('.uxu-carousel__marquee-item');
    expect(visibleCloneItem).toHaveAttribute('tabindex', '-1');
    expect(primaryItem).not.toHaveAttribute('tabindex');
  });

  it('supports custom children slides when items is omitted', () => {
    render(
      <Carousel ariaLabel="Children carousel">
        <div>Custom A</div>
        <div>Custom B</div>
      </Carousel>
    );

    expect(screen.getByText('Custom A')).toBeInTheDocument();
    expect(screen.getByText('Custom B')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Go to slide 2' })).toBeInTheDocument();
  });
});
