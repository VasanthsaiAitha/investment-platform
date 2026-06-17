import { useMemo, useState } from 'react';
import type { MarketQuote } from '@vanguard-investment-platform/shared-types';
import { ErrorBanner, Loader, Table, type Column } from '@vanguard-investment-platform/ui-components';
import { formatCurrency, formatSignedCurrency, useFetch } from '@vanguard-investment-platform/shared-utils';
import styles from './app.module.css';

export function App() {
  const { data, loading, error } = useFetch<ReadonlyArray<MarketQuote>>('/api/market', 10000);
  const [query, setQuery] = useState('');

  const columns = useMemo<ReadonlyArray<Column<MarketQuote>>>(
    () => [
      { key: 'symbol', label: 'Symbol' },
      { key: 'price', label: 'Price', align: 'right', render: (quote) => formatCurrency(quote.price) },
      {
        key: 'change',
        label: 'Change',
        align: 'right',
        render: (quote) => (
          <span className={quote.change >= 0 ? styles.positive : styles.negative}>
            {formatSignedCurrency(quote.change)}
          </span>
        ),
      },
    ],
    []
  );

  const quotes = useMemo(() => {
    const normalized = query.trim().toUpperCase();
    return (data ?? []).filter((quote) => quote.symbol.includes(normalized));
  }, [data, query]);

  return (
    <section className={styles.panel} aria-labelledby="market-title">
      <div className={styles.header}>
        <div>
          <h2 id="market-title">Market Data</h2>
          <p>Quotes refresh every 10 seconds from the API.</p>
        </div>
        <label className={styles.search}>
          <span>Search symbol</span>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="MSFT"
            aria-label="Search market quotes by symbol"
          />
        </label>
      </div>
      {loading ? <Loader label="Loading market data" /> : null}
      {error ? <ErrorBanner message="Unable to load market data" /> : null}
      {!loading && !error ? (
        <Table caption="Market quotes" columns={columns} rows={quotes} getRowId={(quote) => quote.symbol} />
      ) : null}
    </section>
  );
}

export default App;
