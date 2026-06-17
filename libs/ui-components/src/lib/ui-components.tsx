import type { ReactNode } from 'react';
import styles from './ui-components.module.css';

export type Column<T> = Readonly<{
  key: keyof T;
  label: string;
  align?: 'left' | 'right';
  render?: (row: T) => ReactNode;
  sortable?: boolean;
}>;

export type TableProps<T> = Readonly<{
  caption: string;
  columns: ReadonlyArray<Column<T>>;
  rows: ReadonlyArray<T>;
  getRowId: (row: T) => string;
  sortKey?: keyof T;
  sortDirection?: 'asc' | 'desc';
  onSort?: (key: keyof T) => void;
}>;

export function Button({
  children,
  variant = 'primary',
  ...buttonProps
}: React.ButtonHTMLAttributes<HTMLButtonElement> & Readonly<{ variant?: 'primary' | 'secondary' }>) {
  return (
    <button className={`${styles.button} ${styles[variant]}`} {...buttonProps}>
      {children}
    </button>
  );
}

export function Loader({ label = 'Loading' }: Readonly<{ label?: string }>) {
  return (
    <div className={styles.loader} role="status" aria-live="polite">
      <span className={styles.spinner} aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}

export function ErrorBanner({ message }: Readonly<{ message: string }>) {
  return (
    <div className={styles.errorBanner} role="alert">
      {message}
    </div>
  );
}

export function Table<T>({
  caption,
  columns,
  rows,
  getRowId,
  sortKey,
  sortDirection,
  onSort,
}: TableProps<T>) {
  return (
    <div className={styles.tableWrap}>
      <table className={styles.table}>
        <caption>{caption}</caption>
        <thead>
          <tr>
            {columns.map((column) => {
              const sorted = sortKey === column.key;
              const ariaSort = sorted ? (sortDirection === 'asc' ? 'ascending' : 'descending') : 'none';

              return (
                <th key={String(column.key)} scope="col" aria-sort={ariaSort} className={styles[column.align ?? 'left']}>
                  {column.sortable && onSort ? (
                    <button className={styles.sortButton} type="button" onClick={() => onSort(column.key)}>
                      {column.label}
                      {sorted ? <span aria-hidden="true">{sortDirection === 'asc' ? ' ↑' : ' ↓'}</span> : null}
                    </button>
                  ) : (
                    column.label
                  )}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={getRowId(row)}>
              {columns.map((column) => (
                <td key={`${getRowId(row)}-${String(column.key)}`} className={styles[column.align ?? 'left']}>
                  {column.render ? column.render(row) : String(row[column.key])}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default Table;
