// @vitest-environment jsdom
import { describe, it, expect } from 'vitest';
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { Accordion, AccordionItemData } from '../../src/components/composites/Accordion/Accordion';

describe('Accordion Composite Component', () => {
  const sampleItems: AccordionItemData[] = [
    {
      id: 'acc-1',
      title: 'Hesap Güvenliği',
      subtitle: '2FA ve şifre politikaları',
      content: <p>Güvenlik ayarları içeriği</p>,
    },
    {
      id: 'acc-2',
      title: 'Ödeme Yöntemleri',
      content: <p>Kayıtlı kredi kartları</p>,
    },
  ];

  it('should render accordion items with titles and subtitles', () => {
    render(<Accordion items={sampleItems} />);

    expect(screen.getByText('Hesap Güvenliği')).toBeDefined();
    expect(screen.getByText('2FA ve şifre politikaları')).toBeDefined();
    expect(screen.getByText('Ödeme Yöntemleri')).toBeDefined();
    expect(screen.queryByText('Güvenlik ayarları içeriği')).toBeNull();
  });

  it('should expand item on trigger click and toggle aria-expanded', () => {
    render(<Accordion items={sampleItems} />);

    const trigger = screen.getByRole('button', { name: /Hesap Güvenliği/i });
    expect(trigger.getAttribute('aria-expanded')).toBe('false');

    // Click to expand
    fireEvent.click(trigger);
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    expect(screen.getByText('Güvenlik ayarları içeriği')).toBeDefined();

    // Click to collapse
    fireEvent.click(trigger);
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(screen.queryByText('Güvenlik ayarları içeriği')).toBeNull();
  });

  it('should close previous item when single expansion mode is active', () => {
    render(<Accordion items={sampleItems} allowMultiple={false} />);

    const trigger1 = screen.getByRole('button', { name: /Hesap Güvenliği/i });
    const trigger2 = screen.getByRole('button', { name: /Ödeme Yöntemleri/i });

    // Open first
    fireEvent.click(trigger1);
    expect(screen.getByText('Güvenlik ayarları içeriği')).toBeDefined();

    // Open second
    fireEvent.click(trigger2);
    expect(screen.getByText('Kayıtlı kredi kartları')).toBeDefined();
    expect(screen.queryByText('Güvenlik ayarları içeriği')).toBeNull();
  });

  it('should allow multiple items open simultaneously when allowMultiple is true', () => {
    render(<Accordion items={sampleItems} allowMultiple={true} />);

    const trigger1 = screen.getByRole('button', { name: /Hesap Güvenliği/i });
    const trigger2 = screen.getByRole('button', { name: /Ödeme Yöntemleri/i });

    fireEvent.click(trigger1);
    fireEvent.click(trigger2);

    expect(screen.getByText('Güvenlik ayarları içeriği')).toBeDefined();
    expect(screen.getByText('Kayıtlı kredi kartları')).toBeDefined();
  });
});
