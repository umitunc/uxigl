// @vitest-environment jsdom
import { describe, it, expect, vi } from 'vitest';
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { Sidebar } from '../../src/components/composites/Sidebar/Sidebar';
import type { SidebarNavGroup } from '../../src/core/contracts/NavigationContract';

describe('Sidebar Composite Component', () => {
  const sampleGroups: SidebarNavGroup[] = [
    {
      id: 'grp-main',
      title: 'Genel',
      items: [
        {
          id: 'dashboard',
          label: 'Gösterge Paneli',
          badge: 'Yeni',
          subItems: [
            { id: 'overview', label: 'Özet Rapor' },
            { id: 'metrics', label: 'Canlı Metrikler' },
          ],
        },
        {
          id: 'orders',
          label: 'Siparişler',
        },
      ],
    },
  ];

  function createProps(overrides: Partial<React.ComponentProps<typeof Sidebar>> = {}) {
    return {
      groups: sampleGroups,
      activeItemId: 'dashboard',
      activeSubItemId: 'overview',
      collapsed: false,
      mobileOpen: false,
      onToggleCollapse: vi.fn(),
      onCloseMobile: vi.fn(),
      onSelect: vi.fn(),
      onOpenCommandPalette: vi.fn(),
      onOpenThemeStudio: vi.fn(),
      brandTitle: 'uxiGL Enterprise',
      brandSubtitle: 'Design System',
      ...overrides,
    };
  }

  it('should render brand header, navigation groups, items, and expanded sub-items', () => {
    const props = createProps();
    render(<Sidebar {...props} />);

    expect(screen.getByText('uxiGL Enterprise')).toBeDefined();
    expect(screen.getByText('Genel')).toBeDefined();
    expect(screen.getByText('Gösterge Paneli')).toBeDefined();
    expect(screen.getByText('Özet Rapor')).toBeDefined();
    expect(screen.getByText('Siparişler')).toBeDefined();
  });

  it('should invoke onSelect when clicking a navigation item or sub-item', () => {
    const onSelect = vi.fn();
    render(<Sidebar {...createProps({ onSelect })} />);

    fireEvent.click(screen.getByText('Siparişler'));
    expect(onSelect).toHaveBeenCalledWith('orders');

    fireEvent.click(screen.getByText('Canlı Metrikler'));
    expect(onSelect).toHaveBeenCalledWith('dashboard', 'metrics');
  });

  it('should apply mini-rail class when collapsed is true or variant is mini-rail', () => {
    const { container, rerender } = render(<Sidebar {...createProps({ collapsed: true })} />);
    expect(container.querySelector('.uxu-sidebar--collapsed')).not.toBeNull();

    rerender(<Sidebar {...createProps({ variant: 'dual-column' })} />);
    expect(container.querySelector('.uxu-sidebar--dual-column')).not.toBeNull();
  });

  it('should render drawer variant when drawerOpen is true and trigger onCloseDrawer', () => {
    const onCloseDrawer = vi.fn();
    const { container } = render(
      <Sidebar
        {...createProps({
          variant: 'drawer',
          drawerOpen: true,
          onCloseDrawer,
        })}
      />
    );

    const backdrop = container.querySelector('.uxu-sidebar-drawer-backdrop');
    expect(backdrop).not.toBeNull();
    fireEvent.click(backdrop as HTMLElement);
    expect(onCloseDrawer).toHaveBeenCalled();
  });
});
