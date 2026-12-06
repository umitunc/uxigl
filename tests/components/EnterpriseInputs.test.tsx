// @vitest-environment jsdom
import { describe, it, expect, vi } from 'vitest';
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import {
  CurrencyInput,
  DateTimePickerInput,
  MultiSelectTagInput,
  FileUploadDropzone,
  UploadedFileItem,
} from '../../src/components/primitives/EnterpriseInputs/EnterpriseInputs';

describe('EnterpriseInputs Primitive Components', () => {
  describe('CurrencyInput', () => {
    it('should render formatted amount, VAT breakdown pill, and handle currency change', () => {
      const onChange = vi.fn();
      const onCurrencyChange = vi.fn();

      render(
        <CurrencyInput
          label="Fatura Tutarı"
          value={1000}
          currency="TRY"
          vatRate={20}
          onChange={onChange}
          onCurrencyChange={onCurrencyChange}
        />
      );

      expect(screen.getByText('Fatura Tutarı')).toBeDefined();
      expect(screen.getByText(/%20 KDV Dahil:/)).toBeDefined();

      // Switch currency TRY -> USD
      const select = screen.getByRole('combobox', { name: /Para birimi seçin/i });
      fireEvent.change(select, { target: { value: 'USD' } });
      expect(onCurrencyChange).toHaveBeenCalledWith('USD');
    });

    it('should increment amount via +1B quick step button and parse typed decimal input', () => {
      const onChange = vi.fn();
      render(<CurrencyInput value={2500} onChange={onChange} />);

      fireEvent.click(screen.getByRole('button', { name: '+1B' }));
      expect(onChange).toHaveBeenCalledWith(3500);

      const input = screen.getByPlaceholderText('0,00');
      fireEvent.focus(input);
      fireEvent.change(input, { target: { value: '4.250,50' } });
      expect(onChange).toHaveBeenCalledWith(4250.5);
    });
  });

  describe('DateTimePickerInput', () => {
    it('should render date & time inputs and trigger presets (Bugün, +15G Vade, Ay Sonu)', () => {
      const onDateChange = vi.fn();
      const onTimeChange = vi.fn();

      render(
        <DateTimePickerInput
          label="Vade Tarihi"
          dateValue="2026-12-02"
          timeValue="14:30"
          onDateChange={onDateChange}
          onTimeChange={onTimeChange}
        />
      );

      expect(screen.getByText('Vade Tarihi')).toBeDefined();

      fireEvent.click(screen.getByRole('button', { name: 'Bugün' }));
      expect(onDateChange).toHaveBeenCalledWith(expect.stringMatching(/^\d{4}-\d{2}-\d{2}$/));

      fireEvent.click(screen.getByRole('button', { name: '+15G Vade' }));
      expect(onDateChange).toHaveBeenCalledTimes(2);

      fireEvent.click(screen.getByRole('button', { name: 'Ay Sonu' }));
      expect(onDateChange).toHaveBeenCalledTimes(3);

      const timeInput = document.querySelector('input[type="time"]') as HTMLInputElement;
      fireEvent.change(timeInput, { target: { value: '16:45' } });
      expect(onTimeChange).toHaveBeenCalledWith('16:45');
    });

    it('should hide time input when includeTime is false', () => {
      render(
        <DateTimePickerInput
          dateValue="2026-12-02"
          onDateChange={vi.fn()}
          includeTime={false}
        />
      );
      expect(document.querySelector('input[type="time"]')).toBeNull();
    });
  });

  describe('MultiSelectTagInput', () => {
    it('should add tags via Enter key and quick suggestions, and remove via button/Backspace', () => {
      const onChange = vi.fn();
      render(
        <MultiSelectTagInput
          tags={['ISO-27001']}
          onChange={onChange}
          suggestions={['SOC2-Type-II', 'Kurumsal VIP', 'ISO-27001']}
        />
      );

      expect(screen.getByText('1/8 Etiket')).toBeDefined();
      expect(screen.getByText('ISO-27001')).toBeDefined();

      // Add via Enter
      const input = screen.getByPlaceholderText('Yeni ekle...');
      fireEvent.change(input, { target: { value: 'KVKK' } });
      fireEvent.keyDown(input, { key: 'Enter' });
      expect(onChange).toHaveBeenCalledWith(['ISO-27001', 'KVKK']);

      // Add via suggestion chip
      const suggestionBtn = screen.getByRole('button', { name: /SOC2-Type-II/i });
      fireEvent.click(suggestionBtn);
      expect(onChange).toHaveBeenCalledWith(['ISO-27001', 'SOC2-Type-II']);

      // Remove via remove button
      const removeBtn = screen.getByRole('button', { name: /ISO-27001 etiketini kaldır/i });
      fireEvent.click(removeBtn);
      expect(onChange).toHaveBeenCalledWith([]);
    });

    it('should remove last tag on Backspace when input draft is empty', () => {
      const onChange = vi.fn();
      render(<MultiSelectTagInput tags={['Tag1', 'Tag2']} onChange={onChange} />);

      const input = screen.getByPlaceholderText('Yeni ekle...');
      fireEvent.keyDown(input, { key: 'Backspace' });
      expect(onChange).toHaveBeenCalledWith(['Tag1']);
    });
  });

  describe('FileUploadDropzone', () => {
    it('should inject sample enterprise file, render uploaded list, and remove file', () => {
      const onChange = vi.fn();
      const existingFiles: UploadedFileItem[] = [
        {
          id: 'f-1',
          name: 'Fatura-2026.pdf',
          sizeKb: 2048,
          type: 'pdf',
          progress: 100,
          status: 'completed',
        },
      ];

      render(<FileUploadDropzone files={existingFiles} onChange={onChange} />);

      expect(screen.getByText('Fatura-2026.pdf')).toBeDefined();
      expect(screen.getByText(/2\.00 MB/)).toBeDefined();

      // Inject sample file
      const sampleBtn = screen.getByRole('button', { name: /\+ Örnek e-Fatura \/ PDF Ekle/i });
      fireEvent.click(sampleBtn);
      expect(onChange).toHaveBeenCalledWith(
        expect.arrayContaining([
          existingFiles[0],
          expect.objectContaining({ status: 'completed', progress: 100 }),
        ])
      );

      // Remove existing file
      const removeBtn = screen.getByRole('button', { name: /Fatura-2026\.pdf dosyasını kaldır/i });
      fireEvent.click(removeBtn);
      expect(onChange).toHaveBeenCalledWith([]);
    });
  });
});
