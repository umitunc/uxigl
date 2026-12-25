// @vitest-environment jsdom
import { describe, it, expect, beforeEach } from 'vitest';
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { QualityModeToggle } from '../../src/components/composites/QualityModeToggle';
import { ThemeProvider } from '../../src/providers/ThemeProvider';

describe('QualityModeToggle Composite Component', () => {
  beforeEach(() => {
    window.localStorage.clear();
    document.documentElement.removeAttribute('data-webgl');
  });

  it('defaults to Performance mode and toggles to Quality and back', () => {
    render(
      <ThemeProvider initialPreferences={{ webglEnabled: false, reducedMotion: false }}>
        <QualityModeToggle data-testid="quality-toggle" />
      </ThemeProvider>
    );

    const btn = screen.getByTestId('quality-toggle');
    expect(btn.getAttribute('aria-pressed')).toBe('false');
    expect(btn.getAttribute('data-quality-mode')).toBe('performance');
    expect(btn.textContent).toContain('Performans');

    fireEvent.click(btn);
    expect(btn.getAttribute('aria-pressed')).toBe('true');
    expect(btn.getAttribute('data-quality-mode')).toBe('quality');
    expect(btn.textContent).toContain('Kalite');
    expect(document.documentElement.getAttribute('data-webgl')).toBe('true');

    fireEvent.click(btn);
    expect(btn.getAttribute('aria-pressed')).toBe('false');
    expect(btn.getAttribute('data-quality-mode')).toBe('performance');
    expect(document.documentElement.getAttribute('data-webgl')).toBe('false');
  });

  it('renders EN locale labels and clears reducedMotion when enabling Quality', () => {
    render(
      <ThemeProvider initialPreferences={{ webglEnabled: true, reducedMotion: true }}>
        <QualityModeToggle locale="en" data-testid="quality-toggle-en" />
      </ThemeProvider>
    );

    const btn = screen.getByTestId('quality-toggle-en');
    expect(btn.getAttribute('aria-pressed')).toBe('false');
    expect(btn.textContent).toContain('Performance');
    expect(btn.getAttribute('aria-label')).toBe(
      'Performance mode — Enable Liquid Glass'
    );

    fireEvent.click(btn);
    expect(btn.getAttribute('aria-pressed')).toBe('true');
    expect(btn.textContent).toContain('Quality');
    expect(btn.getAttribute('aria-label')).toBe(
      'Liquid Glass on — Switch to Performance'
    );
    expect(document.documentElement.getAttribute('data-webgl')).toBe('true');
  });

  it('renders safely without a ThemeProvider', () => {
    render(<QualityModeToggle data-testid="standalone-toggle" />);
    const btn = screen.getByTestId('standalone-toggle');
    expect(btn.getAttribute('aria-pressed')).toBe('false');
    expect(btn.textContent).toContain('Performans');
    fireEvent.click(btn);
    expect(btn.getAttribute('aria-pressed')).toBe('false');
  });
});
