---
group:
  title: 文档
  order: 5
---

# hooks

## useNotFoundCountDown

通用的 404 组件逻辑

### API

```typescript
const [remainSeconds] = useNotFoundCountDown({
  duration: 5,
  onTimeElapsed,
});
```

### 参数

| 参数          | 说明               | 类型          | 默认值 |
| ------------- | ------------------ | ------------- | ------ |
| duration      | 倒计时时长，单位秒 | `number`      | 5      |
| onTimeElapsed | 倒计时结束回调     | `() => void)` |        |

### 返回值

| 参数          | 说明                                    | 类型     | 默认值 |
| ------------- | --------------------------------------- | -------- | ------ |
| remainSeconds | 剩余时长，用来显示在自定义的 404 组件中 | `number` | -      |
