import { useCallback, useEffect, useReducer } from 'react';

type FetchState<T> = Readonly<{
  data: T | null;
  loading: boolean;
  error: string | null;
}>;

type FetchAction<T> =
  | Readonly<{ type: 'loading' }>
  | Readonly<{ type: 'success'; payload: T }>
  | Readonly<{ type: 'error'; payload: string }>;

const API_BASE_URL =
  process.env['NX_PUBLIC_API_BASE_URL'] ??
  (process.env['NODE_ENV'] === 'production' ? '' : 'http://localhost:3000');

function fetchReducer<T>(state: FetchState<T>, action: FetchAction<T>): FetchState<T> {
  switch (action.type) {
    case 'loading':
      return { ...state, loading: true, error: null };
    case 'success':
      return { data: action.payload, loading: false, error: null };
    case 'error':
      return { ...state, loading: false, error: action.payload };
    default:
      return state;
  }
}

export async function apiClient<TResponse, TBody = unknown>(
  path: string,
  options: RequestInit & Readonly<{ body?: TBody }> = {}
): Promise<TResponse> {
  const headers = new Headers(options.headers);
  headers.set('Accept', 'application/json');

  const init: RequestInit = { ...options, headers };

  if (options.body !== undefined) {
    headers.set('Content-Type', 'application/json');
    init.body = JSON.stringify(options.body);
  }

  const response = await fetch(`${API_BASE_URL}${path}`, init);
  if (!response.ok) {
    throw new Error(`Request failed with ${response.status}`);
  }

  return (await response.json()) as TResponse;
}

export function useFetch<T>(
  path: string,
  intervalMs?: number
): FetchState<T> & Readonly<{ refetch: () => Promise<void> }> {
  const [state, dispatch] = useReducer(fetchReducer<T>, {
    data: null,
    loading: true,
    error: null,
  });

  const refetch = useCallback(async () => {
    dispatch({ type: 'loading' });
    try {
      const data = await apiClient<T>(path);
      dispatch({ type: 'success', payload: data });
    } catch (error) {
      dispatch({
        type: 'error',
        payload: error instanceof Error ? error.message : 'Unknown request error',
      });
    }
  }, [path]);

  useEffect(() => {
    void refetch();
    if (!intervalMs) {
      return undefined;
    }

    const timerId = window.setInterval(() => {
      void refetch();
    }, intervalMs);

    return () => window.clearInterval(timerId);
  }, [intervalMs, refetch]);

  return { ...state, refetch };
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatSignedCurrency(value: number): string {
  const formatted = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 2,
  }).format(Math.abs(value));

  return `${value >= 0 ? '+' : '-'}${formatted}`;
}
