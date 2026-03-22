import react from 'eslint-plugin-react';
import * as reactHooks from 'eslint-plugin-react-hooks';
import sonarjs from 'eslint-plugin-sonarjs';
import importPlugin from 'eslint-plugin-import';
import eslint from '@eslint/js';
import tseslint from 'typescript-eslint';
import prettier from 'eslint-plugin-prettier';
import tseslintParser from '@typescript-eslint/parser';
import stylistic from '@stylistic/eslint-plugin';

// 1. 扩展名打头
// 2. 扩展名结尾
// 3. 扩展名在中间：前后必须有英文字符/空格做分隔，不能直接连接中英文
// const extMatchingRex =
//   /^(?:[\S \t]*[-.& ,+!@#$%^*();\u002f|<>"'?=:_[\]{}~`\t\\、，。])?(jpg|jpeg|png|gif|svg|webp|apng|pdf|doc|docx|ppt|pptx|xls|xlsx|txt|rtf|md|html|xml|zip|rar|7z|iso|exe|rmvb|avi|mpeg|mp4|m4v|mov|asf|flv|f4v|3gp|mp3|wma|wav|ape|flac|ogg|aac|m4a|tif|tiff|bmp|cdr)(?:[-.& ,+!@#$%^*();\u002f|<>"'?=:_[\]{}~`\t\\、，。][\S \t]*)?$/;

/** 返回 no-restricted-syntax selector 配置 */
// const getSelector = (regExp) =>
//   `Literal[value=${regExp}],JSXText[value=${regExp}],TemplateElement[value.raw=${regExp}]`;

/** no-restricted-syntax */
// const noRestrictedSyntax = [
//   {
//     selector: getSelector(/登陆/),
//     message: '禁止在代码中使用文本"登陆"，请使用"登录"替代',
//   },
//   {
//     selector: getSelector(/！/), // 要同时被检测多个字符用 | 分隔
//     message:
//       '尽量避免使用感叹号，会让人觉得是在大喊大叫。当表达祝贺、非常令人兴奋的事情可以考虑使用感叹号。注：如确实需要使用感叹号，在代码当前行disable此规则即可',
//   },
//   {
//     selector: getSelector(/模版/),
//     message:
//       '禁止在代码中使用文本"模版"，请使用"模板"替代，请参考：https://www.yuntim.com/bizmodule/bteam/detail.htm?sysRecordNo=240307012023046083',
//   },
// ];

export default tseslint.config(
  eslint.configs.recommended,
  tseslint.configs.recommendedTypeChecked,
  {
    languageOptions: {
      globals: {
        node: true,
        browser: true,
        es6: true,
        mocha: true,
        Edit: true,
        console: true,
        _: true,
        $: true,
      },
      parser: tseslintParser,
      parserOptions: {
        ecmaFeatures: {
          jsx: true,
        },
        ecmaVersion: 12,
        sourceType: 'module',
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    plugins: {
      react,
      'react-hooks': reactHooks,
      sonarjs,
      import: importPlugin,
      prettier,
      '@stylistic': stylistic,
    },
    settings: {
      react: {
        version: 'detect',
      },
      // 因为默认的 eslint-plugin-import 只支持 js 和 jsx，对于 ts 和 tsx 需要加下面这两个配置，
      'import/parsers': {
        // 使用 TypeScript parser
        '@typescript-eslint/parser': ['.ts', '.tsx'],
      },
      // https://devrsi0n.com/articles/eslint-typescript-import-unsolve
      'import/resolver': {
        typescript: {
          directory: '**/*/tsconfig.json',
        },
      },
    },
    rules: {
      'prettier/prettier': [
        'warn',
        {
          endOfLine: 'auto',
        },
      ],
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'warn',
      'no-await-in-loop': 'warn',
      'react/display-name': 'off', //防止在React组件定义中丢失displayName
      'react/forbid-prop-types': ['warn', { forbid: ['any'] }], //禁止某些propTypes
      'react/jsx-boolean-value': 'error', //在JSX中强制布尔属性符号
      'react/jsx-closing-bracket-location': 'error', //在JSX中验证右括号位置
      'react/jsx-curly-spacing': ['error', { when: 'never', children: true }], //在JSX属性和表达式中加强或禁止大括号内的空格。
      'react/jsx-indent': ['warn', 2], // 语法缩进控制
      'react/jsx-indent-props': ['warn', 2], //验证JSX中的props缩进是否为2个
      'react/jsx-key': 'error', //在数组或迭代器中验证JSX具有key属性
      'react/jsx-max-props-per-line': ['off', { maximum: 3 }], // 限制JSX中单行上的props的最大数量
      'react/jsx-no-bind': 'off', //JSX中不允许使用箭头函数和bind
      'react/jsx-no-duplicate-props': 'error', //防止在JSX中重复的props
      'react/jsx-no-literals': 'off', //防止使用未包装的JSX字符串
      'react/jsx-pascal-case': 'error', //为用户定义的JSX组件强制使用PascalCase
      'react/jsx-sort-props': 'off', //强化props按字母排序
      'react/jsx-uses-react': 'warn', //防止react被错误地标记为未使用
      'react/jsx-uses-vars': 'error', //防止在JSX中使用的变量被错误地标记为未使用
      'react/no-danger': 'warn', //防止使用危险的JSX属性
      'react/no-did-mount-set-state': 'off', //防止在componentDidMount中使用setState
      'react/no-did-update-set-state': 'warn', //防止在componentDidUpdate中使用setState
      'react/no-direct-mutation-state': 'error', //防止this.state的直接变异
      'react/no-multi-comp': 'off', //防止每个文件有多个组件定义
      'react/no-unknown-property': 'warn', //防止使用未知的DOM属性
      'react/prop-types': [
        'warn',
        { ignore: ['dispatch', 'location', 'history', 'form'] },
      ], //防止在React组件定义中丢失props验证
      'react/react-in-jsx-scope': 'off', //使用JSX时防止丢失React
      'react/self-closing-comp': 'error', //防止没有children的组件的额外结束标签
      'react/sort-comp': 'warn', //强制组件方法顺序
      // 'react/no-array-index-key': 'warn', //防止在数组中遍历中使用数组key做索引
      'react/no-deprecated': 'warn', //不使用弃用的方法
      'react/jsx-equals-spacing': 'error', //在JSX属性中强制或禁止等号周围的空格
      // jsx中尽量不使用unsafe的 `val && <Element />` 表达式，转而使用三元表达式
      // 例：https://git.bookln.cn/frontend/yunxietong/commit/9c5ee28aaddcdb5938873819e795b23971bb07b3
      // https://github.com/jsx-eslint/eslint-plugin-react/issues/2073#issuecomment-1146583358
      'react/jsx-no-leaked-render': [
        'warn',
        {
          validStrategies: [
            'ternary',
            // 此规则的!!转换不完善，仅使用三元表达式
            // 'coerce'
          ],
        },
      ],
      // 组件传参时，去除无用花括号
      'react/jsx-curly-brace-presence': 'warn',
      // https://typescript-eslint.io/rules/prefer-enum-initializers
      // why: 防止enum顺序调整之后发生值的改变，避免bug
      '@typescript-eslint/prefer-enum-initializers': 'warn',
      // 代码会变少，可以提升代码可读性
      '@typescript-eslint/prefer-optional-chain': 'warn',
      // 命名规则
      // 还有其他选项可以陆续添加
      '@typescript-eslint/naming-convention': [
        // warn先用一段时间
        'warn',
        { selector: 'enum', format: ['PascalCase'] },
        { selector: 'enumMember', format: ['PascalCase'] },
        { selector: 'typeLike', format: ['PascalCase'] },
      ],
      '@typescript-eslint/no-unsafe-argument': 'warn',
      '@typescript-eslint/no-magic-numbers': [
        'warn',
        {
          ignoreEnums: true,
          ignore: [0, 1, -1],
          ignoreDefaultValues: false,
          detectObjects: false,
          enforceConst: true,
          ignoreReadonlyClassProperties: true,
          ignoreArrayIndexes: true,
        },
      ],
      // 空interface仅作warning
      '@typescript-eslint/no-empty-interface': [
        'warn',
        {
          // 允许仅继承而不新增，如interface A extends B;
          allowSingleExtends: true,
        },
      ],
      // 导入类型时需添加 type 修饰符
      '@typescript-eslint/consistent-type-imports': [
        'error',
        {
          prefer: 'type-imports',
          fixStyle: 'separate-type-imports',
        },
      ],
      // switch case & default最好包裹花括号
      '@stylistic/brace-style': ['warn', '1tbs', { allowSingleLine: false }],
      // 项目中几乎不会用到，对于types而言，貌似用法相当于ES6的import，仅作warn
      // https://www.typescriptlang.org/docs/handbook/triple-slash-directives.html
      // https://typescript-eslint.io/rules/triple-slash-reference/
      '@typescript-eslint/triple-slash-reference': 'warn',
      '@typescript-eslint/no-empty-function': 'warn',
      '@typescript-eslint/no-unused-vars': 'warn',
      '@typescript-eslint/no-explicit-any': 'warn',
      '@typescript-eslint/no-unsafe-return': 'warn',
      '@typescript-eslint/no-unsafe-member-access': 'warn',
      '@typescript-eslint/no-floating-promises': 'warn',
      '@typescript-eslint/no-unused-expressions': [
        'error',
        { allowShortCircuit: true },
      ],
      '@typescript-eslint/unbound-method': 'off',
      '@typescript-eslint/no-misused-promises': [
        'error',
        {
          checksVoidReturn: {
            arguments: false,
            attributes: false,
            inheritedMethods: false,
          },
        },
      ],
      // 两个block之间需要添加空格，增加代码可读性
      // 最好配合ESLint插件 (JetBrains or VSCode)，并配置fixOnSave，方便使用
      'padding-line-between-statements': [
        'warn',
        // 前一行是函数、多行const或以}结尾，
        {
          blankLine: 'always',
          prev: ['function', 'block', 'block-like'],
          next: ['*'],
        },
        // 后一行是函数、多行const或以}结尾
        {
          blankLine: 'always',
          prev: ['*'],
          next: ['function', 'block', 'block-like'],
        },
        // 前一行为export或import
        {
          blankLine: 'always',
          prev: ['cjs-export', 'export', 'import'],
          next: ['*'],
        },
        // 后一行为export或import
        {
          blankLine: 'always',
          prev: ['*'],
          next: ['cjs-export', 'export', 'import'],
        },
        // 前后都为export或import，则忽略
        {
          blankLine: 'any',
          prev: ['cjs-export', 'cjs-import', 'export', 'import'],
          next: ['cjs-export', 'cjs-import', 'export', 'import'],
        },
        // 忽略部分关键字（为了适配arrow functions，暂时不忽略const）
        // 若需要修改规则，如无必要，在你的项目本地.eslintrc中override就好，不改动shared工程的
        {
          blankLine: 'any',
          prev: ['*'],
          next: [
            'let',
            'var',
            'case',
            'default',
            'return',
            'if',
            'switch',
            'while',
            'do',
            'for',
            'try',
          ],
        },
      ],
      // 空函数仅作warn
      // https://eslint.org/docs/latest/rules/no-empty-function
      // Note: you must disable the base rule as it can report incorrect errors
      'no-empty-function': 'off',
      // 若变量未重新赋值，需改为const，仅作warn
      // https://eslint.org/docs/latest/rules/prefer-const
      'prefer-const': 'warn',
      // 单行if等block-like表达式最好包裹花括号
      // https://eslint.org/docs/latest/rules/curly
      curly: ['warn', 'all'],
      // 限制词汇
      // https://eslint.org/docs/latest/rules/no-restricted-syntax
      'no-restricted-syntax': [
        'warn',
        // 限制常用文件扩展名为大写形式
        /* TODO: anye - 暂时禁用，后续优化正则 */
        // {
        //   selector: `Literal[value=${extMatchingRex}]`,
        //   message: '文件扩展名应当使用大写形式。例如：JPG, PNG等。',
        // },
        // ...noRestrictedSyntax.map(({ selector, message }) => ({
        //   selector,
        //   message,
        // })),
      ],
      // 禁止重复字符串（大于10个字符且非纯字母）
      // https://github.com/SonarSource/eslint-plugin-sonarjs/blob/master/docs/rules/no-duplicate-string.md
      // 'sonarjs/no-duplicate-string': ['warn', 2],
      // 提示删除debug代码
      'no-restricted-properties': [
        'warn',
        {
          object: 'console',
          property: 'log',
          message: 'console.log使用完毕后尽量删除。',
        },
        {
          object: 'console',
          property: 'info',
          message: 'console.info使用完毕后尽量删除。',
        },
        {
          object: 'console',
          property: 'time',
          message: 'console.time使用完毕后尽量删除。',
        },
        {
          object: 'console',
          property: 'debug',
          message: 'console.debug使用完毕后尽量删除。',
        },
      ],
      'no-unused-vars': 'warn',
      // 不允许文件之间相互循环引用
      'import/no-cycle': 'error',
      // 因为云协同中使用 lodash 的地方都是类似于 import { debounce } from 'lodash'，默认 'import/named' 规则级别为 error，会导致 eslint 报错，所以暂时手动降级为 warn
      // 直接关闭这个规则
      // https://github.com/import-js/eslint-plugin-import/blob/main/docs/rules/named.md
      'import/named': 'off',
      // 因为很多地方都会重复导出，比如
      /**
     * export * from 'antd';
      // 覆盖 antd message 的组件
      export { message } from './components/message';
     */
      // 所以关闭 'import/export' 规则的校验
      // https://github.com/import-js/eslint-plugin-import/blob/main/docs/rules/export.md
      'import/export': 'off',
      'import/no-unresolved': 'off',
      'no-nested-ternary': 'warn',
      eqeqeq: ['error', 'always'], //使用全等
    },
  },
);
