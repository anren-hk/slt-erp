# 介绍

云梯前端项目默认的 Tailwind Presets。
样式命名参考蚂蚁 v5 代码。

# Tailwind 样式预览

云梯自定义 Tailwind 样式有对应的 stories 可以查看

- 预览地址：https://master--6360b446f8ce639d3e73f69f.chromatic.com/?path=/docs/%E7%AE%80%E4%BB%8B-%E5%BC%80%E5%A7%8B--docs （如无法访问，先点击此链接加入组织 https://www.chromatic.com/builds?appId=6360b446f8ce639d3e73f69f&inviteToken=5176e9e7df994156993d53aed6e5b241）
- 预览代码路径：https://git.bookln.cn/frontend/shared/tree/master/playground/src/stories/tailwind

# 用法

1. 添加 devDependencies：@slt/antd-tailwind-presets @tailwindcss/line-clamp
2. 项目中的 tailwind.config.js 文件中加入配置：

   ```javascript
   module.exports = {
     ...

     // 添加以下代码
     presets: [require('@slt/antd-tailwind-presets')],
     plugins: [require('@tailwindcss/line-clamp')],
     ...
   };
   ```

# 配置

## VSCode 插件

用于代码提示。

文档：https://tailwindcss.com/docs/editor-setup#intelli-sense-for-vs-code

.vscode/extensions.json 文件中增加配置

```json
{
  "recommendations": [
    // ...
    "bradlc.vscode-tailwindcss"
  ]
}
```

## Prettier

用于自动调整 Tailwind class 顺序，利于维护。

文档：

- https://tailwindcss.com/docs/editor-setup#automatic-class-sorting-with-prettier
- https://github.com/tailwindlabs/prettier-plugin-tailwindcss

# 关于 Preflight

https://tailwindcss.com/docs/preflight
默认关闭了 preflight。
由于我们用了第三方 UI 库，如果开启 preflight，可能会导致 Arco 组件、antd 组件等展示异常。

# TODO

- [ ] 关闭 preflight 后，设置 border 需要额外增加 border-solid 或其他 border style，不太方便。需要通过增加自定义 tailwind plugin 写入全局默认 border style 为 solid 来解决这个问题。
