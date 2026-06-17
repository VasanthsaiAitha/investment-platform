import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BrowserRouter } from 'react-router-dom';

import App from './app';

jest.mock('portfolio_mf/App', () => () => <div>Remote Portfolio</div>, { virtual: true });
jest.mock('market_mf/App', () => () => <div>Remote Market</div>, { virtual: true });

describe('App', () => {
  it('opens the dashboard after signing in', async () => {
    const user = userEvent.setup();
    render(
      <BrowserRouter>
        <App />
      </BrowserRouter>
    );

    await user.type(screen.getByLabelText('Username'), 'Admin');
    await user.type(screen.getByLabelText('Password'), '1234');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(screen.getByText('Investment Dashboard')).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Portfolio' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Market' })).toBeTruthy();

    await user.click(screen.getByRole('button', { name: 'Logout' }));
    expect(screen.getByRole('button', { name: 'Sign in' })).toBeTruthy();
  });
});
