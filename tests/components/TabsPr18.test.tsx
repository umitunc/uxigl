// @vitest-environment jsdom
import { describe, it, expect, vi } from 'vitest';
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { Tabs, TabItem } from '../../src/components/composites/Tabs/Tabs';

describe('Tabs Composite Component', () => {
  const sampleItems: TabItem[] = [
    { id: 'tab-overview', label: 'Genel Bakış', count: 3 },
    { id: 'tab-analytics', label: 'Analizler' },
    { id: 'tab-settings', label: 'Ayarlar', disabled: true },
  ];

  it('should render role="tablist" with tab items, labels, and badges', () => {
    render(
      <Tabs
        items={sampleItems}
        activeId="tab-overview"
        onChange={vi.fn()}
      />
    );

    expect(screen.getByRole('tablist')).toBeDefined();
    expect(screen.getByText('Genel Bakış')).toBeDefined();
    expect(screen.getByText('3')).toBeDefined();
    expect(screen.getByText('Analizler')).toBeDefined();
    expect(screen.getByText('Ayarlar')).toBeDefined();
  });

  it('should mark active tab with aria-selected="true" and active class', () => {
    render(
      <Tabs
        items={sampleItems}
        activeId="tab-overview"
        onChange={vi.fn()}
      />
    );

    const activeTab = screen.getByRole('tab', { name: /Genel Bakış/i });
    expect(activeTab.getAttribute('aria-selected')).toBe('true');
    expect(activeTab.classList.contains('uxu-tabs__tab--active')).toBe(true);

    const inactiveTab = screen.getByRole('tab', { name: /Analizler/i });
    expect(inactiveTab.getAttribute('aria-selected')).toBe('false');
  });

  it('should trigger onChange on tab click', () => {
    const onChange = vi.fn();
    render(
      <Tabs
        items={sampleItems}
        activeId="tab-overview"
        onChange={onChange}
      />
    );

    const analyticsTab = screen.getByRole('tab', { name: /Analizler/i });
    fireEvent.click(analyticsTab);

    expect(onChange).toHaveBeenCalledWith('tab-analytics');
  });

  it('should prevent onChange on disabled tab', () => {
    const onChange = vi.fn();
    render(
      <Tabs
        items={sampleItems}
        activeId="tab-overview"
        onChange={onChange}
      />
    );

    const settingsTab = screen.getByRole('tab', { name: /Ayarlar/i });
    fireEvent.click(settingsTab);

    expect(onChange).not.toHaveBeenCalled();
  });

  it('should apply variant styles (underline, pill)', () => {
    const { container, rerender } = render(
      <Tabs
        items={sampleItems}
        activeId="tab-overview"
        onChange={vi.fn()}
        variant="pill"
      />
    );

    let tablist = container.querySelector('.uxu-tabs');
    expect(tablist?.classList.contains('uxu-tabs--pill')).toBe(true);

    rerender(
      <Tabs
        items={sampleItems}
        activeId="tab-overview"
        onChange={vi.fn()}
        variant="underline"
      />
    );
    tablist = container.querySelector('.uxu-tabs');
    expect(tablist?.classList.contains('uxu-tabs--underline')).toBe(true);
  });
});
