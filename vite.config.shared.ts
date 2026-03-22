import legacy from '@vitejs/plugin-legacy';
import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig } from 'vite';
// import topLevelAwait from 'vite-plugin-top-level-await';
import wasm from 'vite-plugin-wasm';

import fs from 'fs';

// 检查命令行参数是否包含 -https
const useHttps = process.argv.includes('-https');
const certPath = path.resolve(__dirname, 'certs/localhost.crt');
const keyPath = path.resolve(__dirname, 'certs/localhost.key');

export default defineConfig({
  plugins: [
    legacy({
      modernPolyfills: true,
      renderLegacyChunks: false,
      modernTargets: [
        'chrome>=100',
        'edge>=100',
        'firefox>=100',
        'safari>=15.4',
        'opera>=100',
        '>0.2%',
        'not ie <= 11',
        'not dead',
      ],
    }),
    react(),
    wasm(),
    // topLevelAwait(),
  ],
  build: {
    sourcemap: true,
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
    },
  },
  define: {
    'process.env': process.env,
  },
  server: {
    ...(useHttps
      ? {
          https: {
            key: fs.readFileSync(keyPath),
            cert: fs.readFileSync(certPath),
          },
        }
      : {}),
  },
});
