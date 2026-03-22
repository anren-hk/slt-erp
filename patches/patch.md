# rc-virtual-list

## 说明

主要是优化 antd 的虚拟列表，目前使用的是`rc-virtual-list@3.19.1`，后续升级需要进行重新 patch。

## 流程

1. 确认使用的版本 `pnpm why rc-virtual-list`
2. 初始化 `pnpm patch rc-virtual-list@3.19.1`
3. 根据第二步提示信息，找到生成的临时代码位置
4. 修改代码
5. 生成补丁文件 `pnpm patch-commit xxx`，xxx 为第二步生成的临时代码路径
6. 需要重启让补丁生效

## rc-virtual-list 改造点

### List.js

- `scrollWidth` 在表格中计算优化（添加滚动条后，宽度存在问题）
- 增加 `-scroll-container` 元素
- 增加 `-extra-height` 元素

### useChildren.js

- `scrollWidth` 缓存

# rc-table

- 虚拟表格改造后，表体存在滚动条，需要处理相关问题：
  - 表头需要增加滚动条宽度，使用 `getTargetScrollBarSize` 内部统一计算方式，具有兼容性
  - 表体的每行数据，计算时需要减去滚动条宽度
