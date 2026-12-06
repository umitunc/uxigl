// @vitest-environment jsdom
import { describe, it, expect, vi } from 'vitest';
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import {
  DataTable,
  DataTableColumn,
} from '../../src/components/composites/DataTable/DataTable';

interface SampleRow extends Record<string, unknown> {
  id: string;
  name: string;
  price: number;
  category: string;
}

describe('DataTable Composite Component', () => {
  const columns: DataTableColumn<SampleRow>[] = [
    { key: 'name', header: 'Ürün Adı', sortable: true },
    { key: 'price', header: 'Fiyat', sortable: true, align: 'right' },
    {
      key: 'category',
      header: 'Kategori',
      render: (row) => <span data-testid={`cat-${row.id}`}>{row.category.toUpperCase()}</span>,
    },
  ];

  const data: SampleRow[] = [
    { id: '1', name: 'Klavye', price: 1500, category: 'Donanım' },
    { id: '2', name: 'Monitör', price: 7500, category: 'Ekran' },
    { id: '3', name: 'Fare', price: 850, category: 'Donanım' },
  ];

  it('should render rows, custom cell renderers, and record count', () => {
    render(<DataTable columns={columns} data={data} rowKey="id" />);

    expect(screen.getByText('Klavye')).toBeDefined();
    expect(screen.getByText('Monitör')).toBeDefined();
    expect(screen.getByText('Fare')).toBeDefined();
    expect(screen.getByTestId('cat-1').textContent).toBe('DONANIM');
    expect(screen.getByText('3 kayıt')).toBeDefined();
  });

  it('should filter rows via instant search input and show empty message when no match', () => {
    render(
      <DataTable
        columns={columns}
        data={data}
        rowKey="id"
        searchable
        emptyMessage="Kayıt yok"
      />
    );

    const searchInput = screen.getByPlaceholderText(/Tabloda filtrele/i);
    fireEvent.change(searchInput, { target: { value: 'Monitör' } });

    expect(screen.getByText('Monitör')).toBeDefined();
    expect(screen.queryByText('Klavye')).toBeNull();
    expect(screen.getByText('1 kayıt')).toBeDefined();

    fireEvent.change(searchInput, { target: { value: 'BilinmeyenÜrün' } });
    expect(screen.getByText('Kayıt yok')).toBeDefined();
    expect(screen.getByText('0 kayıt')).toBeDefined();
  });

  it('should sort numeric and string columns ascending and descending', () => {
    const { container } = render(<DataTable columns={columns} data={data} rowKey="id" />);

    const priceHeader = screen.getByText('Fiyat').closest('th') as HTMLElement;

    // First click -> ascending (850, 1500, 7500)
    fireEvent.click(priceHeader);
    let rows = container.querySelectorAll('tbody tr');
    expect(rows[0].textContent).toContain('Fare');
    expect(rows[2].textContent).toContain('Monitör');

    // Second click -> descending (7500, 1500, 850)
    fireEvent.click(priceHeader);
    rows = container.querySelectorAll('tbody tr');
    expect(rows[0].textContent).toContain('Monitör');
    expect(rows[2].textContent).toContain('Fare');
  });

  it('should support row selection and select-all toggle', () => {
    const { container } = render(
      <DataTable columns={columns} data={data} rowKey="id" selectable />
    );

    // Select all via header checkbox
    const selectAllTh = container.querySelector('.uxu-table__th-check') as HTMLElement;
    fireEvent.click(selectAllTh);
    expect(screen.getByText('3 seçili')).toBeDefined();

    // Deselect all
    fireEvent.click(selectAllTh);
    expect(screen.queryByText(/seçili/)).toBeNull();

    // Select single row
    const firstRowCheck = container.querySelector('tbody .uxu-table__td-check') as HTMLElement;
    fireEvent.click(firstRowCheck);
    expect(screen.getByText('1 seçili')).toBeDefined();
  });

  it('should trigger onRowClick when a data row is clicked', () => {
    const onRowClick = vi.fn();
    render(
      <DataTable
        columns={columns}
        data={data}
        rowKey="id"
        onRowClick={onRowClick}
      />
    );

    const rowCell = screen.getByText('Klavye');
    fireEvent.click(rowCell);

    expect(onRowClick).toHaveBeenCalledWith(data[0]);
  });
});
