import { render, screen } from '@testing-library/react';

import { Table } from './ui-components';

describe('Table', () => {
  it('renders rows with a caption', () => {
    render(
      <Table
        caption="Holdings"
        columns={[{ key: 'symbol', label: 'Symbol' }]}
        rows={[{ id: '1', symbol: 'AAPL' }]}
        getRowId={(row) => row.id}
      />
    );

    expect(screen.getByText('Holdings')).toBeTruthy();
    expect(screen.getByText('AAPL')).toBeTruthy();
  });
});
