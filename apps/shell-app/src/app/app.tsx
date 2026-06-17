import React, { Suspense, useState, type FormEvent } from 'react';
import { Link, NavLink, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from '@vanguard-investment-platform/auth';
import { ErrorBanner, Loader } from '@vanguard-investment-platform/ui-components';
import styles from './app.module.css';

const PortfolioApp = React.lazy(() => import('portfolio_mf/App'));
const MarketApp = React.lazy(() => import('market_mf/App'));

class RemoteBoundary extends React.Component<
  Readonly<{ fallbackMessage: string; children: React.ReactNode }>,
  Readonly<{ hasError: boolean }>
> {
  constructor(props: Readonly<{ fallbackMessage: string; children: React.ReactNode }>) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): Readonly<{ hasError: boolean }> {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return <ErrorBanner message={this.props.fallbackMessage} />;
    }

    return this.props.children;
  }
}

function Dashboard() {
  const { user, canView } = useAuth();

  return (
    <section className={styles.dashboard} aria-labelledby="dashboard-title">
      <div>
        <h1 id="dashboard-title">Investment Dashboard</h1>
        <p>
          Welcome back, {user.name}. Your role is {user.role}.
        </p>
      </div>
      <div className={styles.summaryGrid}>
        <Link to="/portfolio" className={styles.summaryTile} aria-disabled={!canView('showPortfolio')}>
          <span>Portfolio</span>
          <strong>{canView('showPortfolio') ? 'Available' : 'Hidden'}</strong>
        </Link>
        <Link to="/market" className={styles.summaryTile} aria-disabled={!canView('showMarketData')}>
          <span>Market Data</span>
          <strong>{canView('showMarketData') ? 'Live quotes' : 'Hidden'}</strong>
        </Link>
      </div>
    </section>
  );
}

function Layout({ onLogout }: Readonly<{ onLogout: () => void }>) {
  const { user } = useAuth();

  return (
    <div className={styles.shell}>
      <header className={styles.header}>
        <Link to="/" className={styles.brand}>
          Investment Platform
        </Link>
        <nav aria-label="Primary navigation" className={styles.nav}>
          <NavLink to="/" end>
            Dashboard
          </NavLink>
          <NavLink to="/portfolio">Portfolio</NavLink>
          <NavLink to="/market">Market</NavLink>
        </nav>
        <div className={styles.userBadge} aria-label={`Signed in as ${user.name}`}>
          {user.role}
        </div>
        <button className={styles.logoutButton} type="button" onClick={onLogout}>
          Logout
        </button>
      </header>
      <main className={styles.main}>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route
            path="/portfolio"
            element={
              <RemoteBoundary fallbackMessage="Portfolio service unavailable">
                <Suspense fallback={<Loader label="Loading portfolio application" />}>
                  <PortfolioApp />
                </Suspense>
              </RemoteBoundary>
            }
          />
          <Route
            path="/market"
            element={
              <RemoteBoundary fallbackMessage="Market service unavailable">
                <Suspense fallback={<Loader label="Loading market application" />}>
                  <MarketApp />
                </Suspense>
              </RemoteBoundary>
            }
          />
        </Routes>
      </main>
    </div>
  );
}

function SignIn({ onSuccess }: Readonly<{ onSuccess: () => void }>) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (username === 'Admin' && password === '1234') {
      onSuccess();
      return;
    }

    setError('Invalid username or password');
  };

  return (
    <main className={styles.signInPage}>
      <form className={styles.signInForm} onSubmit={handleSubmit}>
        <h1>Investment Platform</h1>
        <label htmlFor="username">Username</label>
        <input id="username" value={username} onChange={(event) => setUsername(event.target.value)} autoComplete="username" />
        <label htmlFor="password">Password</label>
        <input id="password" type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="current-password" />
        {error && <p className={styles.signInError} role="alert">{error}</p>}
        <button type="submit">Sign in</button>
      </form>
    </main>
  );
}

export function App() {
  const [isSignedIn, setIsSignedIn] = useState(false);

  if (!isSignedIn) {
    return <SignIn onSuccess={() => setIsSignedIn(true)} />;
  }

  return (
    <AuthProvider>
      <Layout onLogout={() => setIsSignedIn(false)} />
    </AuthProvider>
  );
}

export default App;
