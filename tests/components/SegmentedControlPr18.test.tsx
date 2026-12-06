// @vitest-environment jsdom
import { describe, it, expect, vi } from 'vitest';
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { SegmentedControl, SegmentedOption } from '../../src/components/composites/SegmentedControl/SegmentedControl';

describe('SegmentedControl Composite Component', () => {
  const sampleOptions: SegmentedOption[] = [
    { value: 'day', label: 'Günlük', badge: 'Yeni' },
    { value: 'week', label: 'Haftalık' },
    { value: 'month', label: 'Aylık' },
    { value: 'year', label: 'Yıllık', disabled: true },
  ];

  it('should render segmented options with labels and badges', () => {
    render(
      <SegmentedControl
        value="day"
        onChange={vi.fn()}
        options={sampleOptions}
        label="Görünüm Aralığı"
      />
    );

    expect(screen.getByText('Görünüm Aralığı')).toBeDefined();
    expect(screen.getByText('Günlük')).toBeDefined();
    expect(screen.getByText('Yeni')).toBeDefined();
    expect(screen.getByText('Haftalık')).toBeDefined();
    expect(screen.getByText('Aylık')).toBeDefined();
  });

  it('should mark selected option with aria-selected="true" and calculate active-index', () => {
    const { container } = render(
      <SegmentedControl
        value="week"
        onChange={vi.fn()}
        options={sampleOptions}
      />
    );

    const weekTab = screen.getByRole('tab', { name: /Haftalık/i });
    expect(weekTab.getAttribute('aria-selected')).toBe('true');

    const control = container.querySelector('.uxu-segmented') as HTMLElement;
    expect(control.style.getPropertyValue('--active-index')).toBe('1');
    expect(control.style.getPropertyValue('--segment-count')).toBe('4');
  });

  it('should trigger onChange with selected value on click', () => {
    const onChange = vi.fn();
    render(
      <SegmentedControl
        value="day"
        onChange={onChange}
        options={sampleOptions}
      />
    );

    const monthTab = screen.getByRole('tab', { name: /Aylık/i });
    fireEvent.click(monthTab);

    expect(onChange).toHaveBeenCalledWith('month');
  });

  it('should prevent selection of disabled options', () => {
    const onChange = vi.fn();
    render(
      <SegmentedControl
        value="day"
        onChange={onChange}
        options={sampleOptions}
      />
    );

    const yearTab = screen.getByRole('tab', { name: /Yıllık/i });
    fireEvent.click(yearTab);

    expect(onChange).not.toHaveBeenCalled();
  });
});
