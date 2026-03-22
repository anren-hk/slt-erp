# Zustand 注意事项

- 目前已引入`immer`，便于更方便的修改不可变状态。
  - https://immerjs.github.io/immer/zh-CN/

```javascript
set((state) => {
  if (state.tabs.find((t) => t.id === tab.id)) {
    const index = state.tabs.findIndex((t) => t.id === tab.id);
    // 直接更改数据
    state.tabs[index] = tab;
  } else {
    state.tabs.push(tab);
  }
  // 直接更改数据
  state.activeId = tab.id;
});
```

- `store`可进行切片拆分，可参考`createTabsSlice`
- `state`每个都单独导出，且可通过`reselect`进行缓存优化
- `actions`统一导出，便于外部调用
- 外部使用的`hooks`通过`index`中的导出
