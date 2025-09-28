const path = require('path');
const CopyPlugin = require('copy-webpack-plugin');

module.exports = {
  webpack: {
    configure: (webpackConfig) => {
      webpackConfig.plugins.push(
        new CopyPlugin({
          patterns: [
            {
              from: path.resolve(__dirname, 'node_modules/cesium/Build/Cesium/Workers'),
              to: 'cesium/Workers'
            },
            {
              from: path.resolve(__dirname, 'node_modules/cesium/Build/Cesium/ThirdParty'),
              to: 'cesium/ThirdParty'
            },
            {
              from: path.resolve(__dirname, 'node_modules/cesium/Build/Cesium/Assets'),
              to: 'cesium/Assets'
            },
            {
              from: path.resolve(__dirname, 'node_modules/cesium/Build/Cesium/Widgets'),
              to: 'cesium/Widgets'
            }
          ]
        })
      );
      return webpackConfig;
    }
  }
};


