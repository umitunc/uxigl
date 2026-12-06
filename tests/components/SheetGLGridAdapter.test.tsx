// @vitest-environment jsdom
import { describe, it, expect, vi } from 'vitest';
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { ThemeProvider } from '../../src/providers/ThemeProvider';

vi.mock('sheetgl', () => ({
  SheetGL: (props: any) => (
    <div
      data-testid="mock-sheetgl"
      data-rows={props.dataSource?.length ?? 0}
      data-cols={props.columns?.length ?? 0}
      data-batch={String(Boolean(props.batchEditMode))}
      data-formula={String(Boolean(props.showFormulaBar))}
    >
      <button
        type="button"
        onClick={() =>
          props.onCellValueChanged?.({
            column: { id: 'grossBalance' },
            oldValue: 1000,
            newValue: 2500,
          })
        }
      >
        Simulate Edit
      </button>
      <button
        type="button"
        onClick={() =>
          props.onSaved?.({
            changes: { inserted: [{}], updated: [{}, {}], deleted: [] },
          })
        }
      >
        Simulate Save
      </button>
    </div>
  ),
}));

import {
  SheetGLGridAdapter,
  SHEETGL_PRESET_META,
} from '../../src/components/composites/SheetGLGridAdapter/SheetGLGridAdapter';

describe('SheetGLGridAdapter Composite Component', () => {
  function renderAdapter(
    overrides: Partial<React.ComponentProps<typeof SheetGLGridAdapter>> = {}
  ) {
    window.localStorage.clear();
    return render(
      <ThemeProvider initialPreferences={{ mode: 'dark', seedPalette: 'ocean' }}>
        <SheetGLGridAdapter initialRowCount={150} showControlBar {...overrides} />
      </ThemeProvider>
    );
  }

  it('should define all 4 enterprise dataset presets in SHEETGL_PRESET_META', () => {
    expect(Object.keys(SHEETGL_PRESET_META)).toEqual([
      'finance-erp',
      'cloud-telemetry',
      'hr-payroll',
      'inventory-supply',
    ]);
  });

  it('should render SheetGL with default finance-erp preset and allow switching scenarios', () => {
    renderAdapter({ showPresetSwitcher: true });

    const mockGrid = screen.getByTestId('mock-sheetgl');
    expect(mockGrid.getAttribute('data-rows')).toBe('150');
    expect(screen.getByText(/Şema: Finans & ERP/)).toBeDefined();

    // Switch to Cloud Telemetry
    fireEvent.click(screen.getByRole('button', { name: /Bulut Telemetri/i }));
    expect(screen.getByText(/Şema: Bulut Telemetri/)).toBeDefined();

    // Switch to HR & Payroll
    fireEvent.click(screen.getByRole('button', { name: /İK & Bordro/i }));
    expect(screen.getByText(/Şema: İK & Bordro/)).toBeDefined();

    // Switch to Inventory & Supply
    fireEvent.click(screen.getByRole('button', { name: /Stok & Lojistik/i }));
    expect(screen.getByText(/Şema: Stok & Lojistik/)).toBeDefined();
  });

  it('should toggle formula bar, batch CRUD mode, and switch row counts', () => {
    renderAdapter();

    const grid = () => screen.getByTestId('mock-sheetgl');
    const initialFormula = grid().getAttribute('data-formula');
    fireEvent.click(screen.getByRole('button', { name: /fx Formül/i }));
    expect(grid().getAttribute('data-formula')).toBe(
      initialFormula === 'true' ? 'false' : 'true'
    );

    const initialBatch = grid().getAttribute('data-batch');
    fireEvent.click(screen.getByRole('button', { name: /Batch CRUD/i }));
    expect(grid().getAttribute('data-batch')).toBe(
      initialBatch === 'true' ? 'false' : 'true'
    );

    fireEvent.click(screen.getByRole('button', { name: /1B Satır/i }));
    expect(grid().getAttribute('data-rows')).toBe('1000');
  });

  it('should log cell value changes and batch save summaries in status bar', () => {
    renderAdapter();

    fireEvent.click(screen.getByRole('button', { name: 'Simulate Edit' }));
    expect(screen.getByText(/Hücre güncellendi: \[grossBalance\] 1000 → 2500/)).toBeDefined();

    fireEvent.click(screen.getByRole('button', { name: 'Simulate Save' }));
    expect(screen.getByText(/Batch kayıt tamamlandı \(3 değişiklik işlendi\)/)).toBeDefined();
  });
});
