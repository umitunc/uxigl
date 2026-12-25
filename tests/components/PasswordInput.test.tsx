// @vitest-environment jsdom
import { describe, it, expect, afterEach, vi } from 'vitest';
import React from 'react';
import { render, screen, cleanup, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import {
  PasswordInput,
  Password,
  evaluatePasswordStrength,
} from '../../src/components/primitives/PasswordInput';

describe('evaluatePasswordStrength', () => {
  it('returns 0 for empty string and clamps non-empty scores between 1 and 4', () => {
    expect(evaluatePasswordStrength('')).toBe(0);
    expect(evaluatePasswordStrength('abc')).toBe(1);
    expect(evaluatePasswordStrength('abcdef')).toBe(1);
    expect(evaluatePasswordStrength('abcdef1')).toBe(2);
    expect(evaluatePasswordStrength('Abcdef12')).toBe(3);
    expect(evaluatePasswordStrength('Abcdef1234!')).toBe(4);
  });
});

describe('PasswordInput', () => {
  afterEach(() => {
    cleanup();
  });

  it('exports Password as an alias to PasswordInput', () => {
    expect(Password).toBe(PasswordInput);
  });

  it('toggles password visibility via the reveal button by default', () => {
    render(
      <PasswordInput
        label="Password"
        value="Secret123!"
        onChange={vi.fn()}
      />
    );

    const input = screen.getByLabelText('Password') as HTMLInputElement;
    expect(input.type).toBe('password');

    const toggleBtn = screen.getByRole('button', { name: 'Şifreyi göster' });
    fireEvent.click(toggleBtn);
    expect(input.type).toBe('text');

    const hideBtn = screen.getByRole('button', { name: 'Şifreyi gizle' });
    fireEvent.click(hideBtn);
    expect(input.type).toBe('password');
  });

  it('hides the reveal toggle when revealable is false', () => {
    render(
      <PasswordInput
        label="PIN"
        value="1234"
        revealable={false}
        onChange={vi.fn()}
      />
    );

    expect(screen.queryByRole('button', { name: 'Şifreyi göster' })).not.toBeInTheDocument();
  });

  it('renders a strength meter with accurate aria-valuenow and custom labels', () => {
    const labels = ['Zayıf', 'Orta', 'İyi', 'Güçlü'] as const;
    const { rerender } = render(
      <PasswordInput
        label="Password"
        value=""
        onChange={vi.fn()}
        showStrength
        strengthLabels={labels}
      />
    );

    const meter = screen.getByRole('meter');
    expect(meter).toHaveAttribute('aria-valuemin', '0');
    expect(meter).toHaveAttribute('aria-valuemax', '4');
    expect(meter).toHaveAttribute('aria-valuenow', '0');

    rerender(
      <PasswordInput
        label="Password"
        value="abcdef1"
        onChange={vi.fn()}
        showStrength
        strengthLabels={labels}
      />
    );

    expect(screen.getByRole('meter')).toHaveAttribute('aria-valuenow', '2');
    expect(screen.getByText('Orta')).toBeInTheDocument();

    rerender(
      <PasswordInput
        label="Password"
        value="Str0ngPass!23"
        onChange={vi.fn()}
        showStrength
        strengthLabels={labels}
      />
    );

    expect(screen.getByRole('meter')).toHaveAttribute('aria-valuenow', '4');
    expect(screen.getByText('Güçlü')).toBeInTheDocument();
  });

  it('forwards validation states and errorText to Input', () => {
    render(
      <PasswordInput
        label="Password"
        value="123"
        onChange={vi.fn()}
        errorText="Too short"
        showStrength
      />
    );

    expect(screen.getByLabelText('Password')).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByText('Too short')).toBeInTheDocument();
  });
});
