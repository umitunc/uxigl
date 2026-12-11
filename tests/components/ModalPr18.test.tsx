// @vitest-environment jsdom
import { describe, it, expect, vi } from 'vitest';
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { Modal } from '../../src/components/composites/Modal/Modal';

describe('Modal Composite Component', () => {
  it('should render nothing when open is false', () => {
    render(
      <Modal open={false} onClose={vi.fn()} title="Gizli Başlık">
        <p>İçerik</p>
      </Modal>
    );

    expect(screen.queryByText('Gizli Başlık')).toBeNull();
    expect(screen.queryByText('İçerik')).toBeNull();
  });

  it('should render title, subtitle, children, and footer when open is true', () => {
    render(
      <Modal
        open={true}
        onClose={vi.fn()}
        title="Hesap Ayarları"
        subtitle="Profil bilgilerinizi güncelleyin"
        footer={<button type="button">Kaydet</button>}
      >
        <p>Form Alanı</p>
      </Modal>
    );

    expect(screen.getByText('Hesap Ayarları')).toBeDefined();
    expect(screen.getByText('Profil bilgilerinizi güncelleyin')).toBeDefined();
    expect(screen.getByText('Form Alanı')).toBeDefined();
    expect(screen.getByRole('button', { name: /Kaydet/i })).toBeDefined();
  });

  it('should trigger onClose on close button, and only on backdrop click when closeOnBackdrop is enabled', () => {
    const onClose = vi.fn();
    const { rerender } = render(
      <Modal open={true} onClose={onClose} title="Diyalog">
        <p>İçerik</p>
      </Modal>
    );

    // Close button
    const closeBtn = screen.getByRole('button', { name: /Kapat/i });
    fireEvent.click(closeBtn);
    expect(onClose).toHaveBeenCalledTimes(1);

    // Backdrop overlay does not close by default
    const backdrop = document.querySelector('.uxu-modal-backdrop') as HTMLElement;
    fireEvent.click(backdrop);
    expect(onClose).toHaveBeenCalledTimes(1);

    // Backdrop overlay closes when closeOnBackdrop is true
    rerender(
      <Modal open={true} onClose={onClose} title="Diyalog" closeOnBackdrop={true}>
        <p>İçerik</p>
      </Modal>
    );
    fireEvent.click(document.querySelector('.uxu-modal-backdrop') as HTMLElement);
    expect(onClose).toHaveBeenCalledTimes(2);
  });

  it('should prevent onClose trigger when clicking inside modal dialog', () => {
    const onClose = vi.fn();
    render(
      <Modal open={true} onClose={onClose} title="Modal Pencere">
        <div data-testid="modal-content">İç Alan</div>
      </Modal>
    );

    fireEvent.click(screen.getByTestId('modal-content'));
    expect(onClose).not.toHaveBeenCalled();
  });

  it('should only trigger onClose on Escape key when closeOnEscape is enabled', () => {
    const onClose = vi.fn();
    const { rerender } = render(
      <Modal open={true} onClose={onClose} title="ESC Test">
        <p>İçerik</p>
      </Modal>
    );

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onClose).not.toHaveBeenCalled();

    rerender(
      <Modal open={true} onClose={onClose} title="ESC Test" closeOnEscape={true}>
        <p>İçerik</p>
      </Modal>
    );
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('should manage document body overflow on mount and unmount', () => {
    const { unmount } = render(
      <Modal open={true} onClose={vi.fn()} title="Overflow Test">
        <p>Test</p>
      </Modal>
    );

    expect(document.body.style.overflow).toBe('hidden');

    unmount();
    expect(document.body.style.overflow).toBe('');
  });
});
