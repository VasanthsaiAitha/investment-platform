const { NxAppWebpackPlugin } = require('@nx/webpack/app-plugin');
const { NxReactWebpackPlugin } = require('@nx/react/webpack-plugin');
const { container } = require('webpack');
const { join } = require('path');
const deps = require('../../package.json').dependencies;
const { ModuleFederationPlugin } = container;
const isProduction = process.env['NODE_ENV'] === 'production';

module.exports = {
  output: {
    path: join(__dirname, '../../dist/apps/portfolio-mf'),
    clean: true,
    publicPath: isProduction ? '/portfolio-mf/' : 'http://localhost:4201/',
    uniqueName: 'portfolio_mf',
    chunkLoadingGlobal: 'webpackChunk_portfolio_mf',
  },
  optimization: {
    runtimeChunk: false,
  },
  devServer: {
    port: 4201,
    hot: false,
    liveReload: false,
    client: {
      overlay: false,
    },
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Cross-Origin-Resource-Policy': 'cross-origin',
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
      assets: ['./src/favicon.ico', './src/assets'],
      styles: ['./src/styles.css'],
      outputHashing: process.env['NODE_ENV'] === 'production' ? 'all' : 'none',
      optimization: false,
    }),
    new NxReactWebpackPlugin({
      // Uncomment this line if you don't want to use SVGR
      // See: https://react-svgr.com/
      // svgr: false
    }),
    new ModuleFederationPlugin({
      name: 'portfolio_mf',
      filename: 'remoteEntry.js',
      library: { type: 'window', name: 'portfolio_mf' },
      runtime: false,
      exposes: {
        './App': './src/app/app.tsx',
      },
      shared: {
        react: { singleton: true, requiredVersion: deps.react },
        'react-dom': { singleton: true, requiredVersion: deps['react-dom'] },
        'react-router-dom': { singleton: true, requiredVersion: deps['react-router-dom'] },
      },
    }),
  ],
};
