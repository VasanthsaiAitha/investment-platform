export type UserRole = 'Admin' | 'Investor' | 'Advisor';

export interface Holding {
  id: string;
  symbol: string;
  quantity: number;
  marketValue: number;
}

export interface MarketQuote {
  symbol: string;
  price: number;
  change: number;
}

export interface DashboardPreferences {
  showMarketData: boolean;
  showPortfolio: boolean;
}

export interface User {
  id: string;
  name: string;
  role: UserRole;
  preferences: DashboardPreferences;
}

export type SortDirection = 'asc' | 'desc';

export type SortState<T> = Readonly<{
  key: keyof T;
  direction: SortDirection;
}>;
