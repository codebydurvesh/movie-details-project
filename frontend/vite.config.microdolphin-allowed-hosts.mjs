import { defineConfig, mergeConfig } from 'vite';
import baseConfigExport from './vite.config.js';

export default defineConfig(async (env) => {
  const base =
    typeof baseConfigExport === 'function' ? await baseConfigExport(env) : await baseConfigExport;
  return mergeConfig(base, { server: { allowedHosts: true } });
});

