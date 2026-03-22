module.exports = {
  // 可选类型
  types: [
    { value: '🚀 feat', name: 'feat:     新功能' },
    { value: '🐛 fix', name: 'fix:      修复' },
    { value: '📝 docs', name: 'docs:     文档变更' },
    { value: '🏠 style', name: 'style:    代码格式(不影响代码运行的变动)' },
    {
      value: '♻️ refactor',
      name: 'refactor: 重构(既不是增加feature，也不是修复bug)',
    },
    { value: '⚡️ perf', name: 'perf:     性能优化' },
    { value: '✅ test', name: 'test:     增加测试' },
    { value: '⚙️ chore', name: 'chore:    构建过程或辅助工具的变动' },
    { value: '⏪ revert', name: 'revert:   回滚 commit' },
    {
      value: '⌛build',
      name: 'build:    构建流程、外部依赖变更（如升级 npm 包、修改 webpack 配置等）',
    },
  ],
  // scope 类型（定义之后，可通过上下键选择）
  scopes: [
    ['components', '组件相关'],
    ['hooks', 'hook 相关'],
    ['utils', 'utils 相关'],
    ['antd', '对 Ant Design 的调整'],
    ['styles', '样式相关'],
    ['standard', '代码规范相关'],
    ['optimize', '优化相关'],
    ['deps', '项目依赖'],
    ['auth', '对 auth 修改'],
    ['other', '其他修改'],
    // 如果选择 custom，可自定义scope。当修改影响超过单个的 scope 时，可以指定为 *
    ['custom', '以上都不是？我要自定义'],
  ].map(([value, description]) => {
    return {
      value,
      name: `${value.padEnd(30)} (${description})`,
    };
  }),
  // 消息步骤
  messages: {
    type: '确保本次提交遵循代码规范！\n选择你要提交的类: ',
    scope: '\n选择一个 scope（可选）: ',
    // 选择 scope: custom 时会出下面的提示
    customScope: '请输入自定义的 scope: ',
    subject: '填写简短精炼的变更描述: \n',
    body: '填写更加详细的变更描述，可以附上新增功能的描述或 bug 链接（可选）。使用 "|" 换行: \n',
    breaking: '列举非兼容性重大的变更（可选）: \n',
    footer: '请输入要关闭的issue(可选): ',
    confirmCommit: '确认使用以上信息提交？(y/n)',
  },
  // 跳过空的 scope
  skipEmptyScopes: true,
  // 跳过步骤
  skipQuestions: ['footer'],
  // subject文字长度默认是72
  subjectLimit: 100,
  // 在 scope 选择的时，选择 empty 表示 scope 缺省，如果选择 custom，则可以自己输入信息
  allowCustomScopes: true,
  // 只有我们 type 选择了 feat 或者是 fix，才会询问我们 breaking message.
  allowBreakingChanges: ['🚀 feat', '🐛 fix'],
};
