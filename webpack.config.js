const ModuleFederationPlugin = require("webpack/lib/container/ModuleFederationPlugin");
const mf = require("@angular-architects/module-federation/webpack");
const path = require("path");
const fs = require("fs");
const dotenv = require("dotenv");
const dotenv_expand = require("dotenv-expand");
const webpack = require("webpack");
const share = mf.share;

const sharedMappings = new mf.SharedMappings();
sharedMappings.register(
  path.join(__dirname, 'tsconfig.json'),
  [/* mapped paths to share */]);

function getClientEnvironment(prefix) {
  const env = process.env.NG_APP_ENV || process.env.NODE_ENV;
  const dotenvBase = path.resolve(process.cwd(), ".env");
  const dotenvFiles = [
    env && `${dotenvBase}.${env}.local`,
    // Don't include `.env.local` for `test` environment
    // since normally you expect tests to produce the same
    // results for everyone
    env && env !== "test" && `${dotenvBase}.local`,
    env && `${dotenvBase}.${env}`,
    dotenvBase
  ].filter(Boolean);
  // Load environment variables from .env* files. Suppress warnings using silent
  // if this file is missing. dotenv will never modify any environment variables
  // that have already been set.  Variable expansion is supported in .env files.
  // https://github.com/motdotla/dotenv
  // https://github.com/motdotla/dotenv-expand
  dotenvFiles.forEach((dotenvFile) => {
    if (fs.existsSync(dotenvFile)) {
      dotenv_expand.expand(dotenv.config({
        path: dotenvFile
      }));
    }
  });
  const processEnv = {
    ...process.env,
    NG_APP_ENV: env
  };
  return Object.keys(processEnv)
    .filter((key) => prefix.test(key))
    .reduce(
      (env, key) => {
        env.raw[key] = processEnv[key];
        env.stringified[key] = JSON.stringify(processEnv[key]);
        return env;
      },
      {
        raw: {},
        stringified: {}
      }
    );
}

const { raw, stringified } = getClientEnvironment(/^NG_APP/i);
module.exports = {
  output: {
    uniqueName: "remoteApp",
    publicPath: "auto",
    scriptType: "text/javascript"
  },
  optimization: {
    runtimeChunk: false
  },
  resolve: {
    alias: {
      ...sharedMappings.getAliases(),
    }
  },
  experiments: {
    outputModule: true
  },
  plugins: [
    new webpack.DefinePlugin({
      "import.meta.env": stringified
    }),
    new ModuleFederationPlugin({

      // For remotes (please adjust)
      name: "ellipticalBlastSelfConfigFrontendApp",
      filename: "remoteEntry.js",
      exposes: {
        './MfeAppModule': "./src/app/mfe-app/mfe-app.module.ts",
      },

      shared: share({
        "@angular/core": { singleton: true, strictVersion: true, requiredVersion: 'auto' }, 
        "@angular/common": { singleton: true, strictVersion: true, requiredVersion: 'auto' }, 
        "@angular/common/http": { singleton: true, strictVersion: true, requiredVersion: 'auto' }, 
        "@angular/router": { singleton: true, strictVersion: true, requiredVersion: 'auto' },
        "ngx-toastr": { singleton: true, strictVersion: true, requiredVersion: 'auto' },
        "@self-config" : { singleton: true, strictVersion: true },
        ...sharedMappings.getDescriptors()
      })

    }),
    sharedMappings.getPlugin()
  ],
};

// module.exports = (config, options) => {
//   config.pl
// }
