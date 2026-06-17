import { render, screen } from '@testing-library/react';

import App from './app';

describe('App', () => {
  beforeEach(() => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => [{ id: 'h-1', symbol: 'AAPL', quantity: 20, marketValue: 3800 }],
    }) as jest.Mock;
  });

  it('loads portfolio data', async () => {
    render(<App />);

    expect(await screen.findByText('AAPL')).toBeTruthy();
    expect(screen.getByText('$3,800')).toBeTruthy();
  });
});
