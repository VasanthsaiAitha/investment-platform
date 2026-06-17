import { useCallback, useMemo, useState } from 'react';
import type { Holding, SortState } from '@vanguard-investment-platform/shared-types';
import { Button, ErrorBanner, Loader, Table, type Column } from '@vanguard-investment-platform/ui-components';
import { formatCurrency, useFetch } from '@vanguard-investment-platform/shared-utils';
import styles from './app.module.css';

const pageSize = 4;

export function App() {
  const { data, loading, error } = useFetch<ReadonlyArray<Holding>>('/api/portfolio');
  const [filter, setFilter] = useState('');
  const [page, setPage] = useState(0);
  const [sort, setSort] = useState<SortState<Holding>>({ key: 'symbol', direction: 'asc' });

  const columns = useMemo<ReadonlyArray<Column<Holding>>>(
    () => [
      { key: 'symbol', label: 'Symbol', sortable: true },
      { key: 'quantity', label: 'Qty', align: 'right', sortable: true },
      {
        key: 'marketValue',
        label: 'Value',
        align: 'right',
        sortable: true,
        render: (holding) => formatCurrency(holding.marketValue),
      },
    ],
    []
  );

  const onSort = useCallback((key: keyof Holding) => {
    setSort((current) => ({
      key,
      direction: current.key === key && current.direction === 'asc' ? 'desc' : 'asc',
    }));
  }, []);

  const filteredRows = useMemo(() => {
    const rows = data ?? [];
    const normalizedFilter = filter.trim().toUpperCase();
    return rows
      .filter((holding) => holding.symbol.includes(normalizedFilter))
      .sort((left, right) => {
        const leftValue = left[sort.key];
        const rightValue = right[sort.key];
        const comparison = leftValue > rightValue ? 1 : leftValue < rightValue ? -1 : 0;
        return sort.direction === 'asc' ? comparison : -comparison;
      });
  }, [data, filter, sort]);

  const maxPage = Math.max(0, Math.ceil(filteredRows.length / pageSize) - 1);
  const visibleRows = useMemo(
    () => filteredRows.slice(page * pageSize, page * pageSize + pageSize),
    [filteredRows, page]
  );

  const onFilterChange = useCallback((value: string) => {
    setFilter(value);
    setPage(0);
  }, []);

  return (
    <section className={styles.panel} aria-labelledby="portfolio-title">
      <div className={styles.header}>
        <div>
          <h2 id="portfolio-title">Portfolio</h2>
          <p>Holdings with client-side sorting, filtering, and pagination.</p>
        </div>
        <label className={styles.search}>
          <span>Filter symbol</span>
          <input
            value={filter}
            onChange={(event) => onFilterChange(event.target.value)}
            placeholder="AAPL"
            aria-label="Filter holdings by symbol"
          />
        </label>
      </div>
      {loading ? <Loader label="Loading portfolio" /> : null}
      {error ? <ErrorBanner message="Unable to load portfolio data" /> : null}
      {!loading && !error ? (
        <>
          <Table
            caption="Current holdings"
            columns={columns}
            rows={visibleRows}
            getRowId={(holding) => holding.id}
            sortKey={sort.key}
            sortDirection={sort.direction}
            onSort={onSort}
          />
          <div className={styles.pagination} aria-label="Portfolio pagination">
            <Button variant="secondary" disabled={page === 0} onClick={() => setPage((current) => Math.max(0, current - 1))}>
              Previous
            </Button>
            <span>
              Page {page + 1} of {maxPage + 1}
            </span>
            <Button variant="secondary" disabled={page >= maxPage} onClick={() => setPage((current) => Math.min(maxPage, current + 1))}>
              Next
            </Button>
          </div>
        </>
      ) : null}
    </section>
  );
}

export default App;
