// @vitest-environment jsdom
import { describe, it, expect, vi } from 'vitest';
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import {
  Stepper,
  Timeline,
  Pagination,
  StepperItem,
  TimelineEventItem,
} from '../../src/components/composites/Stepper/Stepper';

describe('Stepper, Timeline & Pagination Composite Components', () => {
  describe('Stepper', () => {
    const steps: StepperItem[] = [
      { id: 's1', title: 'Sipariş Bilgileri', description: 'Adres ve iletişim' },
      { id: 's2', title: 'Ödeme', badge: 'Aktif' },
      { id: 's3', title: 'Onay', subtitle: 'Son kontrol' },
    ];

    it('should render steps with computed completed, active, and upcoming statuses', () => {
      const { container } = render(<Stepper steps={steps} activeStepIndex={1} />);

      expect(screen.getByText('Sipariş Bilgileri')).toBeDefined();
      expect(screen.getByText('Ödeme')).toBeDefined();
      expect(screen.getByText('Aktif')).toBeDefined();
      expect(screen.getByText('Onay')).toBeDefined();

      const items = container.querySelectorAll('.uxu-stepper__item');
      expect(items[0].classList.contains('uxu-stepper__item--completed')).toBe(true);
      expect(items[1].classList.contains('uxu-stepper__item--active')).toBe(true);
      expect(items[2].classList.contains('uxu-stepper__item--upcoming')).toBe(true);
    });

    it('should trigger onStepClick on click and Enter/Space keyboard interaction', () => {
      const onStepClick = vi.fn();
      render(<Stepper steps={steps} activeStepIndex={0} onStepClick={onStepClick} />);

      const stepButtons = screen.getAllByRole('button');
      fireEvent.click(stepButtons[1]);
      expect(onStepClick).toHaveBeenCalledWith(1);

      fireEvent.keyDown(stepButtons[2], { key: 'Enter' });
      expect(onStepClick).toHaveBeenCalledWith(2);

      fireEvent.keyDown(stepButtons[0], { key: ' ' });
      expect(onStepClick).toHaveBeenCalledWith(0);
    });

    it('should support vertical orientation and explicit error status', () => {
      const errorSteps: StepperItem[] = [
        { id: 'e1', title: 'Doğrulama', status: 'error' },
      ];
      const { container } = render(
        <Stepper steps={errorSteps} orientation="vertical" />
      );

      expect(container.querySelector('.uxu-stepper--vertical')).not.toBeNull();
      expect(container.querySelector('.uxu-stepper__item--error')).not.toBeNull();
    });
  });

  describe('Timeline', () => {
    const events: TimelineEventItem[] = [
      {
        id: 'ev-1',
        title: 'Sipariş Oluşturuldu',
        description: 'Müşteri sepeti onayladı',
        timestamp: '10:30',
        actor: 'Sistem',
        tone: 'success',
        badge: 'Yeni',
      },
      {
        id: 'ev-2',
        title: 'Kargoya Verildi',
        timestamp: '14:15',
        tone: 'info',
      },
    ];

    it('should render timeline events with timestamps, actors, badges, and rail lines', () => {
      const { container } = render(<Timeline items={events} />);

      expect(screen.getByText('Sipariş Oluşturuldu')).toBeDefined();
      expect(screen.getByText('Müşteri sepeti onayladı')).toBeDefined();
      expect(screen.getByText('10:30')).toBeDefined();
      expect(screen.getByText('Sistem')).toBeDefined();
      expect(screen.getByText('Yeni')).toBeDefined();
      expect(screen.getByText('Kargoya Verildi')).toBeDefined();

      // Only non-last items have connector rail line
      expect(container.querySelectorAll('.uxu-timeline__line').length).toBe(1);
    });
  });

  describe('Pagination', () => {
    it('should render page info, buttons, and handle next/prev/page clicks', () => {
      const onPageChange = vi.fn();
      render(
        <Pagination
          currentPage={2}
          totalPages={4}
          totalItems={40}
          onPageChange={onPageChange}
        />
      );

      expect(screen.getByText('40')).toBeDefined();
      expect(screen.getByText('2 / 4')).toBeDefined();

      fireEvent.click(screen.getByRole('button', { name: 'Önceki sayfa' }));
      expect(onPageChange).toHaveBeenCalledWith(1);

      fireEvent.click(screen.getByRole('button', { name: 'Sonraki sayfa' }));
      expect(onPageChange).toHaveBeenCalledWith(3);

      fireEvent.click(screen.getByRole('button', { name: '4' }));
      expect(onPageChange).toHaveBeenCalledWith(4);
    });

    it('should disable prev on first page, next on last page, and handle pageSize changes', () => {
      const onPageSizeChange = vi.fn();
      const { rerender } = render(
        <Pagination
          currentPage={1}
          totalPages={3}
          pageSize={10}
          onPageChange={vi.fn()}
          onPageSizeChange={onPageSizeChange}
        />
      );

      const prevBtn = screen.getByRole('button', { name: 'Önceki sayfa' }) as HTMLButtonElement;
      const nextBtn = screen.getByRole('button', { name: 'Sonraki sayfa' }) as HTMLButtonElement;
      expect(prevBtn.disabled).toBe(true);
      expect(nextBtn.disabled).toBe(false);

      const sizeSelect = screen.getByRole('combobox', { name: /Sayfa başına kayıt sayısı/i });
      fireEvent.change(sizeSelect, { target: { value: '25' } });
      expect(onPageSizeChange).toHaveBeenCalledWith(25);

      rerender(
        <Pagination
          currentPage={3}
          totalPages={3}
          onPageChange={vi.fn()}
        />
      );
      expect((screen.getByRole('button', { name: 'Sonraki sayfa' }) as HTMLButtonElement).disabled).toBe(true);
    });
  });
});
