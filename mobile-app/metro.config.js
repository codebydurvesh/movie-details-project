// Metro configuration for Expo.
// The Expo defaults already handle expo-router + react-native-web (web export).
// Extend `config` below only if the app genuinely needs custom resolver/transformer rules.
const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

/** @type {import('expo/metro-config').MetroConfig} */
const config = getDefaultConfig(__dirname);

// The companion API backend lives in `./server` — a separate Node server, NOT
// part of the React Native bundle. Keep Metro from crawling or bundling it (it
// has its own node_modules and would break the app bundle).
const serverDir = path.resolve(__dirname, 'server');
const serverBlock = new RegExp('^' + serverDir.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '[\\\\/].*$');
const existing = config.resolver.blockList;
config.resolver.blockList = existing ? [].concat(existing, serverBlock) : serverBlock;

module.exports = config;
