// @vitest-environment jsdom
import { describe, it, expect, vi } from 'vitest';
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { Drawer } from '../../src/components/composites/Drawer/Drawer';

describe('Drawer Composite Component', () => {
  it('should return null when open is false', () => {
    render(
      <Drawer open={false} onClose={vi.fn()} title="Kapalı Panel">
        <p>İçerik</p>
      </Drawer>
    );

    expect(screen.queryByText('Kapalı Panel')).toBeNull();
  });

  it('should render title, subtitle, badge, and footer when open is true', () => {
    render(
      <Drawer
        open={true}
        onClose={vi.fn()}
        title="Filtreleme Paneli"
        subtitle="Sonuçları daraltın"
        badge="12 Aktif"
        footer={<button type="button">Uygula</button>}
      >
        <div>Filtre Seçenekleri</div>
      </Drawer>
    );

    expect(screen.getByText('Filtreleme Paneli')).toBeDefined();
    expect(screen.getByText('Sonuçları daraltın')).toBeDefined();
    expect(screen.getByText('12 Aktif')).toBeDefined();
    expect(screen.getByText('Filtre Seçenekleri')).toBeDefined();
    expect(screen.getByRole('button', { name: /Uygula/i })).toBeDefined();
  });

  it('should apply placement and size classes', () => {
    const { container, rerender } = render(
      <Drawer
        open={true}
        onClose={vi.fn()}
        title="Sol Panel"
        placement="left"
        size="lg"
      >
        <p>Sol</p>
      </Drawer>
    );

    let panel = container.querySelector('.uxu-drawer-panel');
    expect(panel?.classList.contains('uxu-drawer-panel--left')).toBe(true);
    expect(panel?.classList.contains('uxu-drawer-panel--lg')).toBe(true);

    rerender(
      <Drawer
        open={true}
        onClose={vi.fn()}
        title="Alt Panel"
        placement="bottom"
        size="sm"
      >
        <p>Alt</p>
      </Drawer>
    );

    panel = container.querySelector('.uxu-drawer-panel');
    expect(panel?.classList.contains('uxu-drawer-panel--bottom')).toBe(true);
    expect(panel?.classList.contains('uxu-drawer-panel--sm')).toBe(true);
  });

  it('should trigger onClose on backdrop click, close button, and Escape key', () => {
    const onClose = vi.fn();
    const { container } = render(
      <Drawer open={true} onClose={onClose} title="Kapatılabilir Panel">
        <p>İçerik</p>
      </Drawer>
    );

    // Close button
    const closeBtn = screen.getByRole('button', { name: /Kapat/i });
    fireEvent.click(closeBtn);
    expect(onClose).toHaveBeenCalledTimes(1);

    // Backdrop click
    const overlay = container.querySelector('.uxu-drawer-overlay') as HTMLElement;
    fireEvent.click(overlay);
    expect(onClose).toHaveBeenCalledTimes(2);

    // Escape key
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(3);
  });
});
