const upperCase = (str) => str.replace(str[0], str[0].toUpperCase());

const lowerCase = (str) => str.replace(str[0], str[0].toLowerCase());

module.exports = {
  templates: [
    {
      name: '快速创建组件模板',
      path: 'template/quicklyCreateComponent',
    },
    {
      name: '快速创建页面模板',
      path: 'template/quicklyCreatePage',
    },
  ],
  placeholder: [
    ['%LowerCaseModule%', ({ module }) => lowerCase(module)],
    ['%UpperCaseModule%', ({ module }) => upperCase(module)],
    ['folder', ({ module }) => lowerCase(module)],
    ['tsx.txt', ({ module }) => upperCase(module) + '.tsx'],
    ['hooks.txt', ({ module }) => `use${upperCase(module)}` + '.tsx'],
    ['styles.txt', () => 'styles.ts'],
    ['types.txt', () => 'types.ts'],
  ],
  overwrite: false,
  ignoreDefaultPlaceholder: false,
};
