/*
* User webpack settings file. You can add your own settings here.
* Changes from this file will be merged into the base webpack configuration file.
* This file will not be overwritten by the subsequent spfx-fast-serve calls.
*/

// you can add your project related webpack configuration here, it will be merged using webpack-merge module
// i.e. plugins: [new webpack.Plugin()]
const webpack = require('webpack');

const webpackConfig = {
  // webpack 5 no longer polyfills the Node 'Buffer' global; xlsx-style needs it for Excel export
  plugins: [new webpack.ProvidePlugin({ Buffer: ['buffer', 'Buffer'] })],
  // xlsx-style references Node built-ins and an optional './cptable' module (same as gulpfile.js)
  resolve: {
    fallback: {
      fs: false,
      crypto: false
    },
    alias: { './cptable': false }
  }
}

// for even more fine-grained control, you can apply custom webpack settings using below function
const transformConfig = function (initialWebpackConfig) {
  // transform the initial webpack config here, i.e.
  // initialWebpackConfig.plugins.push(new webpack.Plugin()); etc.

  return initialWebpackConfig;
}

module.exports = {
  webpackConfig,
  transformConfig
}
