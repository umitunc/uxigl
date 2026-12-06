// @vitest-environment jsdom
import { describe, it, expect, vi } from 'vitest';
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { ThemeProvider, useTheme } from '../../src/providers/ThemeProvider';
import type {
  IThemeEngine,
  IThemeStorageAdapter,
} from '../../src/core/contracts/ThemeContract';

const ThemeTestHarness: React.FC = () => {
  const {
    preferences,
    resolvedMode,
    setMode,
    toggleMode,
    setSeedPalette,
    setRadiusScale,
    resetPreferences,
  } = useTheme();

  return (
    <div>
      <span data-testid="mode">{preferences.mode}</span>
      <span data-testid="resolved-mode">{resolvedMode}</span>
      <span data-testid="palette">{preferences.seedPalette}</span>
      <span data-testid="radius">{preferences.radiusScale}</span>
      <button type="button" onClick={() => setMode('light')}>
        Set Light
      </button>
      <button type="button" onClick={toggleMode}>
        Toggle Mode
      </button>
      <button type="button" onClick={() => setSeedPalette('emerald')}>
        Set Emerald
      </button>
      <button type="button" onClick={() => setRadiusScale('pill')}>
        Set Pill
      </button>
      <button type="button" onClick={resetPreferences}>
        Reset
      </button>
    </div>
  );
};

describe('ThemeProvider & useTheme', () => {
  function createMocks() {
    const storageAdapter: IThemeStorageAdapter = {
      loadPreferences: vi.fn(() => null),
      savePreferences: vi.fn(),
      clearPreferences: vi.fn(),
    };
    const themeEngine: IThemeEngine = {
      applyTheme: vi.fn(),
    };
    return { storageAdapter, themeEngine };
  }

  it('should throw when useTheme is called outside ThemeProvider', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const BrokenConsumer = () => {
      useTheme();
      return null;
    };

    expect(() => render(<BrokenConsumer />)).toThrow(
      /useTheme must be used within a <ThemeProvider \/>/
    );
    spy.mockRestore();
  });

  it('should initialize with initialPreferences and invoke themeEngine.applyTheme', () => {
    const { storageAdapter, themeEngine } = createMocks();

    render(
      <ThemeProvider
        storageAdapter={storageAdapter}
        themeEngine={themeEngine}
        initialPreferences={{ mode: 'dark', seedPalette: 'ocean' }}
      >
        <ThemeTestHarness />
      </ThemeProvider>
    );

    expect(screen.getByTestId('mode').textContent).toBe('dark');
    expect(screen.getByTestId('resolved-mode').textContent).toBe('dark');
    expect(screen.getByTestId('palette').textContent).toBe('ocean');
    expect(themeEngine.applyTheme).toHaveBeenCalled();
  });

  it('should update mode, toggle mode, change palette and radius, and persist via storageAdapter', () => {
    const { storageAdapter, themeEngine } = createMocks();

    render(
      <ThemeProvider
        storageAdapter={storageAdapter}
        themeEngine={themeEngine}
        initialPreferences={{ mode: 'dark' }}
      >
        <ThemeTestHarness />
      </ThemeProvider>
    );

    // Toggle dark -> light
    fireEvent.click(screen.getByRole('button', { name: 'Toggle Mode' }));
    expect(screen.getByTestId('mode').textContent).toBe('light');
    expect(screen.getByTestId('resolved-mode').textContent).toBe('light');

    // Change palette to emerald
    fireEvent.click(screen.getByRole('button', { name: 'Set Emerald' }));
    expect(screen.getByTestId('palette').textContent).toBe('emerald');

    // Change radius to pill
    fireEvent.click(screen.getByRole('button', { name: 'Set Pill' }));
    expect(screen.getByTestId('radius').textContent).toBe('pill');

    expect(storageAdapter.savePreferences).toHaveBeenCalled();
  });

  it('should reset preferences back to defaults on resetPreferences', () => {
    const { storageAdapter, themeEngine } = createMocks();

    render(
      <ThemeProvider
        storageAdapter={storageAdapter}
        themeEngine={themeEngine}
        initialPreferences={{ mode: 'light', radiusScale: 'pill' }}
      >
        <ThemeTestHarness />
      </ThemeProvider>
    );

    fireEvent.click(screen.getByRole('button', { name: 'Set Emerald' }));
    expect(screen.getByTestId('palette').textContent).toBe('emerald');

    fireEvent.click(screen.getByRole('button', { name: 'Reset' }));
    expect(storageAdapter.clearPreferences).toHaveBeenCalled();
    expect(screen.getByTestId('radius').textContent).toBe('pill');
  });
});
