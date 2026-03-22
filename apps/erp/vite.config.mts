import path from 'path';
import type { UserConfig } from 'vite';
import { defineConfig, loadEnv, mergeConfig } from 'vite';
import { sentryVitePlugin } from '@sentry/vite-plugin';
import sharedViteConfig from '../../vite.config.shared';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');

  return mergeConfig<UserConfig, UserConfig>(sharedViteConfig, {
    base: './',
    build: {
      sourcemap: true,
    },
    plugins: [
      sentryVitePlugin({
        org: env.VITE_SENTRY_ORG,
        project: env.VITE_SENTRY_PROJECT,
        authToken: env.SENTRY_AUTH_TOKEN,
        sourcemaps: {
          filesToDeleteAfterUpload: ['dist/assets/*.js.map'],
        },
        release: {
          name: `${env.VITE_SENTRY_PROJECT}@${env.VITE_APP_VERSION}`,
        },
      }),
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, 'src'),
      },
    },
    server: {
      proxy: {
        '/api': {
          target: env.VITE_PROXY_BASE_URL,
          changeOrigin: true,
        },
      },
    },
  });
});
