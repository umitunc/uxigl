// @vitest-environment jsdom
import { describe, it, expect, vi } from 'vitest';
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import {
  CommandPalette,
  CommandActionItem,
} from '../../src/components/composites/CommandPalette/CommandPalette';

describe('CommandPalette Composite Component', () => {
  function createActions() {
    return [
      {
        id: 'act-theme',
        title: 'Karanlık Tema',
        subtitle: 'Arayüzü koyu moda geçir',
        category: 'Tema',
        shortcut: '⌘D',
        onSelect: vi.fn(),
      },
      {
        id: 'act-docs',
        title: 'Dokümantasyon',
        subtitle: 'API referansını aç',
        category: 'Yardım',
        onSelect: vi.fn(),
      },
      {
        id: 'act-grid',
        title: 'SheetGL Tablosu',
        category: 'Bileşen',
        onSelect: vi.fn(),
      },
    ] as (CommandActionItem & { onSelect: ReturnType<typeof vi.fn> })[];
  }

  it('should render nothing when open is false', () => {
    const actions = createActions();
    render(<CommandPalette open={false} onClose={vi.fn()} actions={actions} />);
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('should render actions, filter by query, and show empty state when no match', () => {
    const actions = createActions();
    render(<CommandPalette open={true} onClose={vi.fn()} actions={actions} />);

    expect(screen.getByRole('dialog', { name: /Komut Paleti/i })).toBeDefined();
    expect(screen.getByText('Karanlık Tema')).toBeDefined();
    expect(screen.getByText('Dokümantasyon')).toBeDefined();
    expect(screen.getByText('SheetGL Tablosu')).toBeDefined();

    const input = screen.getByRole('textbox');
    fireEvent.change(input, { target: { value: 'SheetGL' } });

    expect(screen.getByText('SheetGL Tablosu')).toBeDefined();
    expect(screen.queryByText('Karanlık Tema')).toBeNull();

    // Clear query button
    const clearBtn = screen.getByRole('button', { name: /Aramayı Temizle/i });
    fireEvent.click(clearBtn);
    expect(screen.getByText('Karanlık Tema')).toBeDefined();

    // Empty state
    fireEvent.change(input, { target: { value: 'olmayan-komut-xyz' } });
    expect(screen.getByText(/eşleşen bir komut bulunamadı/i)).toBeDefined();
  });

  it('should support keyboard navigation (ArrowDown, ArrowUp, Enter) and execute action', () => {
    const actions = createActions();
    const onClose = vi.fn();
    render(<CommandPalette open={true} onClose={onClose} actions={actions} />);

    const dialog = screen.getByRole('dialog');

    // Move selection down to index 1 ("Dokümantasyon")
    fireEvent.keyDown(dialog, { key: 'ArrowDown' });
    // Execute with Enter
    fireEvent.keyDown(dialog, { key: 'Enter' });

    expect(actions[1].onSelect).toHaveBeenCalledTimes(1);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('should execute action on click and close palette', () => {
    const actions = createActions();
    const onClose = vi.fn();
    render(<CommandPalette open={true} onClose={onClose} actions={actions} />);

    const btn = screen.getByText('Karanlık Tema').closest('button') as HTMLButtonElement;
    fireEvent.click(btn);

    expect(actions[0].onSelect).toHaveBeenCalledTimes(1);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('should close on backdrop click and Escape key', () => {
    const actions = createActions();
    const onClose = vi.fn();
    const { container } = render(
      <CommandPalette open={true} onClose={onClose} actions={actions} />
    );

    const backdrop = document.querySelector('.uxu-cmd-backdrop') as HTMLElement;
    fireEvent.mouseDown(backdrop);
    fireEvent.click(backdrop);
    expect(onClose).toHaveBeenCalledTimes(1);

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(2);
  });
});
