import { render, screen } from '@testing-library/react';

import { AuthProvider, useAuth } from './auth';

describe('Auth', () => {
  it('provides shared auth state', () => {
    function Consumer() {
      const { user } = useAuth();
      return <span>{user.role}</span>;
    }

    render(
      <AuthProvider>
        <Consumer />
      </AuthProvider>
    );

    expect(screen.getByText('Investor')).toBeTruthy();
  });
});
