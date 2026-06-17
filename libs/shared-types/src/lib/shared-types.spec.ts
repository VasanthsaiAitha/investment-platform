import type { DashboardPreferences, Holding, MarketQuote, User } from './shared-types';

describe('shared types', () => {
  it('models investment dashboard contracts', () => {
    const preferences: DashboardPreferences = {
      showMarketData: true,
      showPortfolio: true,
    };
    const holding: Holding = {
      id: 'h1',
      symbol: 'AAPL',
      quantity: 20,
      marketValue: 3800,
    };
    const quote: MarketQuote = {
      symbol: 'AAPL',
      price: 190,
      change: 1.25,
    };
    const user: User = {
      id: 'u1',
      name: 'Avery Investor',
      role: 'Investor',
      preferences,
    };

    expect(holding.symbol).toBe(quote.symbol);
    expect(user.preferences.showPortfolio).toBe(true);
  });
});
