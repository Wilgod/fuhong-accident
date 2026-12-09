'use strict';

const build = require('@microsoft/sp-build-web');
const webpack = require('webpack');

build.addSuppression(`Warning - [sass] The local CSS class 'ms-Grid' is not camelCase and will not be type-safe.`);

// xlsx-style references Node built-ins and an optional './cptable' module that webpack 5 no longer stubs.
build.configureWebpack.mergeConfig({
  additionalConfiguration: (generatedConfiguration) => {
    generatedConfiguration.resolve = generatedConfiguration.resolve || {};
    generatedConfiguration.resolve.fallback = Object.assign({}, generatedConfiguration.resolve.fallback, {
      fs: false,
      crypto: false
    });
    // './cptable' is never required at runtime (cpexcel.js defines cptable inline), so map it to an empty module.
    generatedConfiguration.resolve.alias = Object.assign({}, generatedConfiguration.resolve.alias, { './cptable': false });
    // webpack 5 no longer polyfills the Node 'Buffer' global; xlsx-style needs it to load jszip and write Excel files.
    generatedConfiguration.plugins = generatedConfiguration.plugins || [];
    generatedConfiguration.plugins.push(new webpack.ProvidePlugin({ Buffer: ['buffer', 'Buffer'] }));
    return generatedConfiguration;
  }
});

var getTasks = build.rig.getTasks;
build.rig.getTasks = function () {
  var result = getTasks.call(build.rig);

  result.set('serve', result.get('serve-deprecated'));

  return result;
};

/* fast-serve */
const { addFastServe } = require("spfx-fast-serve-helpers");
addFastServe(build);
/* end of fast-serve */

build.initialize(require('gulp'));
