import { render, screen } from '@testing-library/react';

import App from './app';

describe('App', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => [{ symbol: 'MSFT', price: 346.67, change: -0.82 }],
    }) as jest.Mock;
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('loads market data', async () => {
    render(<App />);

    expect(await screen.findByText('MSFT')).toBeTruthy();
    expect(screen.getByText('$347')).toBeTruthy();
  });
});
