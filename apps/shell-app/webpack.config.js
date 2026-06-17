const { NxAppWebpackPlugin } = require('@nx/webpack/app-plugin');
const { NxReactWebpackPlugin } = require('@nx/react/webpack-plugin');
const { container } = require('webpack');
const { join } = require('path');
const deps = require('../../package.json').dependencies;
const { ModuleFederationPlugin } = container;
const isProduction = process.env['NODE_ENV'] === 'production';
const portfolioRemoteUrl =
  process.env['NX_PUBLIC_PORTFOLIO_REMOTE_URL'] ??
  (isProduction ? '/portfolio-mf/remoteEntry.js' : 'http://localhost:4201/remoteEntry.js');
const marketRemoteUrl =
  process.env['NX_PUBLIC_MARKET_REMOTE_URL'] ??
  (isProduction ? '/market-mf/remoteEntry.js' : 'http://localhost:4202/remoteEntry.js');

const remoteLoader = (globalName, remoteUrl) => `promise new Promise((resolve, reject) => {
  if (window['${globalName}']) {
    resolve({
      get: (request) => window['${globalName}'].get(request),
      init: (shareScope) => {
        try {
          return window['${globalName}'].init(shareScope);
        } catch (error) {
          console.warn('${globalName} was already initialized', error);
        }
      },
    });
    return;
  }

  const script = document.createElement('script');
  script.src = '${remoteUrl}?v=' + Date.now();
  script.type = 'text/javascript';
  script.async = true;
  script.onload = () => {
    const container = window['${globalName}'];
    if (!container) {
      reject(new Error('${globalName} container was not registered'));
      return;
    }
    resolve({
      get: (request) => container.get(request),
      init: (shareScope) => {
        try {
          return container.init(shareScope);
        } catch (error) {
          console.warn('${globalName} was already initialized', error);
        }
      },
    });
  };
  script.onerror = () => reject(new Error('Failed to load ${remoteUrl}'));
  document.head.appendChild(script);
})`;

module.exports = {
  output: {
    path: join(__dirname, '../../dist/apps/shell-app'),
    clean: true,
    publicPath: 'auto',
    uniqueName: 'shell_app',
    chunkLoadingGlobal: 'webpackChunk_shell_app',
  },
  devServer: {
    port: 4200,
    hot: false,
    liveReload: false,
    client: {
      overlay: false,
    },
    historyApiFallback: {
      index: '/index.html',
      disableDotRule: true,
      htmlAcceptHeaders: ['text/html', 'application/xhtml+xml'],
    },
  },
  plugins: [
    new NxAppWebpackPlugin({
      tsConfig: './tsconfig.app.json',
      compiler: 'babel',
      main: './src/main.tsx',
      index: './src/index.html',
      baseHref: '/',
      assets: ["./src/favicon.ico","./src/assets"],
      styles: ["./src/styles.css"],
      outputHashing: process.env['NODE_ENV'] === 'production' ? 'all' : 'none',
      optimization: process.env['NODE_ENV'] === 'production',
    }),
    new NxReactWebpackPlugin({
      // Uncomment this line if you don't want to use SVGR
      // See: https://react-svgr.com/
      // svgr: false
    }),
    new ModuleFederationPlugin({
      name: 'shell_app',
      remotes: {
        portfolio_mf: remoteLoader('portfolio_mf', portfolioRemoteUrl),
        market_mf: remoteLoader('market_mf', marketRemoteUrl),
      },
      shared: {
        react: { singleton: true, requiredVersion: deps.react },
        'react-dom': { singleton: true, requiredVersion: deps['react-dom'] },
        'react-router-dom': { singleton: true, requiredVersion: deps['react-router-dom'] },
      },
    }),
  ],
};
