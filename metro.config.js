const { getDefaultConfig, mergeConfig } = require('@react-native/metro-config');
const { withNativeWind } = require("nativewind/metro");

/**
 * Metro configuration
 * https://reactnative.dev/docs/metro
 *
 * @type {import('@react-native/metro-config').MetroConfig}
 */
const config={}
const mergedConfig =  mergeConfig(getDefaultConfig(__dirname), config);

// 1. Merge your project defaults

// 2. Wrap the configuration with NativeWind and specify your global.css input path
module.exports = withNativeWind(mergedConfig, { input: "./global.css" });
