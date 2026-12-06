// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React from 'react';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { ToastProvider, useToast } from '../../src/providers/ToastProvider';

const ToastTestHarness: React.FC<{ onAction?: () => void }> = ({ onAction }) => {
  const { notify, clearAll, setDefaultPlacement, defaultPlacement, toasts } = useToast();
  return (
    <div>
      <span data-testid="placement">{defaultPlacement}</span>
      <span data-testid="count">{toasts.length}</span>
      <button
        type="button"
        onClick={() =>
          notify({
            title: 'Kayıt Başarılı',
            description: 'Verileriniz sunucuya aktarıldı',
            tone: 'success',
            durationMs: 3000,
          })
        }
      >
        Show Success
      </button>
      <button
        type="button"
        onClick={() =>
          notify({
            title: 'Geri Alınabilir İşlem',
            tone: 'warning',
            placement: 'top-center',
            durationMs: 0,
            actionLabel: 'Geri Al',
            onAction,
          })
        }
      >
        Show Action
      </button>
      <button type="button" onClick={() => setDefaultPlacement('top-right')}>
        Set Top Right
      </button>
      <button type="button" onClick={clearAll}>
        Clear All
      </button>
    </div>
  );
};

describe('ToastProvider & useToast', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('should throw when useToast is called outside ToastProvider', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const BrokenConsumer = () => {
      useToast();
      return null;
    };

    expect(() => render(<BrokenConsumer />)).toThrow(
      /useToast must be used within a <ToastProvider \/>/
    );
    spy.mockRestore();
  });

  it('should notify, render toast in viewport, and auto-dismiss after durationMs', () => {
    render(
      <ToastProvider>
        <ToastTestHarness />
      </ToastProvider>
    );

    expect(screen.getByTestId('placement').textContent).toBe('bottom-right');

    fireEvent.click(screen.getByRole('button', { name: 'Show Success' }));

    expect(screen.getByText('Kayıt Başarılı')).toBeDefined();
    expect(screen.getByText('Verileriniz sunucuya aktarıldı')).toBeDefined();
    expect(screen.getByTestId('count').textContent).toBe('1');

    // Auto-dismiss after 3000ms
    act(() => {
      vi.advanceTimersByTime(3100);
    });

    expect(screen.queryByText('Kayıt Başarılı')).toBeNull();
    expect(screen.getByTestId('count').textContent).toBe('0');
  });

  it('should trigger action button callback and dismiss toast on click', () => {
    const onAction = vi.fn();
    render(
      <ToastProvider>
        <ToastTestHarness onAction={onAction} />
      </ToastProvider>
    );

    fireEvent.click(screen.getByRole('button', { name: 'Show Action' }));
    expect(screen.getByText('Geri Alınabilir İşlem')).toBeDefined();

    const actionBtn = screen.getByRole('button', { name: 'Geri Al' });
    fireEvent.click(actionBtn);

    expect(onAction).toHaveBeenCalledTimes(1);
    expect(screen.queryByText('Geri Alınabilir İşlem')).toBeNull();
  });

  it('should dismiss manually via close button and clearAll', () => {
    render(
      <ToastProvider>
        <ToastTestHarness />
      </ToastProvider>
    );

    fireEvent.click(screen.getByRole('button', { name: 'Show Action' }));
    const closeBtn = screen.getByRole('button', { name: /Bildirimi kapat/i });
    fireEvent.click(closeBtn);
    expect(screen.getByTestId('count').textContent).toBe('0');

    // Trigger two and clearAll
    fireEvent.click(screen.getByRole('button', { name: 'Show Action' }));
    fireEvent.click(screen.getByRole('button', { name: 'Show Success' }));
    expect(screen.getByTestId('count').textContent).toBe('2');

    fireEvent.click(screen.getByRole('button', { name: 'Clear All' }));
    expect(screen.getByTestId('count').textContent).toBe('0');
  });

  it('should update defaultPlacement', () => {
    render(
      <ToastProvider>
        <ToastTestHarness />
      </ToastProvider>
    );

    fireEvent.click(screen.getByRole('button', { name: 'Set Top Right' }));
    expect(screen.getByTestId('placement').textContent).toBe('top-right');
  });
});
