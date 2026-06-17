import cors from 'cors';
import express from 'express';
import path from 'node:path';
import type { DashboardPreferences, Holding, MarketQuote, User } from '@vanguard-investment-platform/shared-types';

const host = process.env.HOST ?? (process.env.NODE_ENV === 'production' ? '0.0.0.0' : 'localhost');
const port = process.env.PORT ? Number(process.env.PORT) : 3000;

const app = express();
app.use(cors());
app.use(express.json());

const portfolio: ReadonlyArray<Holding> = [
  { id: 'h-1', symbol: 'AAPL', quantity: 20, marketValue: 3800 },
  { id: 'h-2', symbol: 'MSFT', quantity: 15, marketValue: 5200 },
  { id: 'h-3', symbol: 'VTI', quantity: 42, marketValue: 10584 },
  { id: 'h-4', symbol: 'BND', quantity: 60, marketValue: 4302 },
  { id: 'h-5', symbol: 'VXUS', quantity: 35, marketValue: 2149 },
  { id: 'h-6', symbol: 'NVDA', quantity: 8, marketValue: 9360 },
];

const market: ReadonlyArray<MarketQuote> = [
  { symbol: 'AAPL', price: 190.12, change: 1.25 },
  { symbol: 'MSFT', price: 346.67, change: -0.82 },
  { symbol: 'VTI', price: 252.48, change: 0.51 },
  { symbol: 'BND', price: 71.7, change: -0.11 },
  { symbol: 'VXUS', price: 61.41, change: 0.18 },
  { symbol: 'NVDA', price: 1170.33, change: 14.1 },
];

let preferences: DashboardPreferences = {
  showMarketData: true,
  showPortfolio: true,
};

app.get('/api/portfolio', (_req, res) => {
  res.json(portfolio);
});

app.get('/api/market', (_req, res) => {
  const jittered = market.map((quote) => ({
    ...quote,
    price: Number((quote.price + Math.random() * 2 - 1).toFixed(2)),
  }));
  res.json(jittered);
});

app.get('/api/user', (_req, res) => {
  const user: User = {
    id: 'u-100',
    name: 'Avery Investor',
    role: 'Investor',
    preferences,
  };
  res.json(user);
});

app.post('/api/preferences', (req, res) => {
  preferences = req.body as DashboardPreferences;
  res.status(202).json(preferences);
});

app.get('/', (_req, res, next) => {
  if (process.env.NODE_ENV !== 'production') {
    res.send({ message: 'Investment Platform API' });
    return;
  }
  next();
});

if (process.env.NODE_ENV === 'production') {
  const distRoot = path.resolve(process.cwd(), 'dist/apps');
  const shellRoot = path.join(distRoot, 'shell-app');

  app.use('/portfolio-mf', express.static(path.join(distRoot, 'portfolio-mf')));
  app.use('/market-mf', express.static(path.join(distRoot, 'market-mf')));
  app.use(express.static(shellRoot));
  app.get('/{*splat}', (_req, res) => {
    res.sendFile(path.join(shellRoot, 'index.html'));
  });
}

app.listen(port, host, () => {
  console.log(`[ ready ] http://${host}:${port}`);
});
