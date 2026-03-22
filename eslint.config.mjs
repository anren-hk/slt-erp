import sltConfig from '@slt/eslint-config';
import { defineConfig } from 'eslint/config';

export default defineConfig([
  sltConfig,
  // ignores放到下面一个对象里面不生效，需要单独提出来一个对象放
  // https://github.com/eslint/eslint/discussions/18304#discussioncomment-9069706
  {
    ignores: [
      'node_modules/',
      '**/public',
      'scripts',
      '/pnpm-lock.yaml',
      '.DS_Store',
      '**/*.mjs',
      '**/*.js',
    ],
  },
  {
    files: ['**/*.{ts,tsx}'],
    rules: {
      'import/no-unresolved': 'off',
      'react/prop-types': 'off',
      // indent: [
      //   'error',
      //   2,
      //   {
      //     SwitchCase: 1,
      //     offsetTernaryExpressions: true,
      //   },
      // ],
      indent: 'off',
    },
  },
]);
