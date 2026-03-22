import { createRequire } from 'node:module';
import type { Config } from 'tailwindcss';

const require = createRequire(import.meta.url);

export default {
  content: [
    './src/**/*.{ts,tsx}',
    '../../features/biz/src/**/*.{ts,tsx}',
    '../../packages/base-ui/src/**/*.{ts,tsx}',
    '../../packages/biz-ui/src/**/*.{ts,tsx}',
    './index.html',
  ],
  theme: {
    extend: {
      colors: {},
    },
  },
  presets: [require('@slt/antd-tailwind-presets')],
} satisfies Config;
