/** @type {import('syncpack').RcFile} */
const config = {
  /* 需要处理的文件 */
  source: ['package.json', 'packages/*/package.json', 'apps/*/package.json'],
  /* 要处理的依赖类型 */
  dependencyTypes: ['prod', 'dev'],
  /* package.json 中需要 A-Z 排序的字段 */
  sortAz: ['dependencies', 'devDependencies', 'peerDependencies'],
  versionGroups: [
    {
      label: '安装本地包时，优先使用 workspace 版本',
      dependencies: [
        /* 代表所有本地包 */
        '$LOCAL',
      ],
      dependencyTypes: ['prod', 'dev'],
      /* 以上包始终使用 workspace 版本 */
      pinVersion: 'workspace:*',
    },
    {
      label: '忽略指定包，不做修改',
      dependencies: ['@ant-design/**', '**/*antd*'],
      isIgnored: true,
    },
    {
      label: '版本对比后，默认取最高的版本',
      preferVersion: 'highestSemver',
    },
  ],
};

module.exports = config;
