import { createRequire } from 'node:module';
import type { Config } from 'tailwindcss';

const require = createRequire(import.meta.url);

/** 仅用于packages中的tailwindcss智能提示，不作用于apps内 */
const packagesConfig = {
  content: [
    // packages 目录下的所有包
    './packages/**/src/**/*.{js,jsx,ts,tsx,html}',

    // 排除 node_modules
    '!**/node_modules/**',
  ],
  theme: {
    extend: {
      colors: {},
    },
  },
  presets: [require('@slt/antd-tailwind-presets')],
} satisfies Config;

export default packagesConfig;
