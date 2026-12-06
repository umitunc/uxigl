// @vitest-environment jsdom
import { describe, it, expect } from 'vitest';
import React from 'react';
import { render, screen } from '@testing-library/react';
import { StatCard } from '../../src/components/composites/StatCard/StatCard';

describe('StatCard Composite Component', () => {
  it('should render label, value, delta and subtitle', () => {
    render(
      <StatCard
        label="Toplam Gelir"
        value="₺1.240.500"
        delta="+%18.4"
        trend="up"
        subtitle="Geçen aya kıyasla"
      />
    );

    expect(screen.getByText('Toplam Gelir')).toBeDefined();
    expect(screen.getByText('₺1.240.500')).toBeDefined();
    expect(screen.getByText('+%18.4')).toBeDefined();
    expect(screen.getByText('Geçen aya kıyasla')).toBeDefined();
  });

  it('should render SVG sparkline polyline with points calculated from sparklineData', () => {
    const data = [10, 20, 15, 30, 25];
    const { container } = render(
      <StatCard
        label="Aktif Kullanıcılar"
        value="3.420"
        sparklineData={data}
      />
    );

    const svg = container.querySelector('.uxu-stat-card__sparkline');
    expect(svg).toBeDefined();

    const polyline = container.querySelector('polyline');
    expect(polyline).toBeDefined();
    const pointsAttr = polyline?.getAttribute('points');
    expect(pointsAttr).toBeDefined();
    expect(pointsAttr?.length).toBeGreaterThan(0);
  });

  it('should render trending down indicator when trend is down', () => {
    const { container } = render(
      <StatCard
        label="Hemen Çıkma Oranı"
        value="%24.2"
        delta="-%2.1"
        trend="down"
        tone="danger"
      />
    );

    const card = container.querySelector('.uxu-stat-card');
    expect(card?.classList.contains('uxu-stat-card--danger')).toBe(true);
    const delta = container.querySelector('.uxu-stat-card__delta--down');
    expect(delta).toBeDefined();
  });
});
