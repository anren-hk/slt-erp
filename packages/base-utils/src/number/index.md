---
group:
  title: 文档
  order: 4
---

# number

## correctNumPrecision

处理最终数据精度问题 如 0.3000000004 -> 0.3

<!-- ### 代码演示 -->

<!-- #### 基础用法 -->

<!-- <code src="./demo/demo1.tsx" /> -->

<!-- #### 传入 DOM 节点 -->

<!-- <code src="./demo/demo2.tsx" /> -->

#### API

```typescript
const price = correctNumPrecision(0.1 + 0.2); // 0.3
```

#### 参数

| 参数      | 说明                                                                      | 类型     | 默认值 |
| --------- | ------------------------------------------------------------------------- | -------- | ------ |
| number    | 需要处理的数值                                                            | `number` | -      |
| precision | 精度范围 [[see]](https://mathjs.org/docs/reference/functions/format.html) | `number` | 14     |

#### 返回值

| 参数   | 说明         | 类型     | 默认值 |
| ------ | ------------ | -------- | ------ |
| number | 处理后的数值 | `number` | -      |

## retainNumberFourDecimal

数值精度处理: 使用 10000 精度，四舍五入移除 4 位精度的问题

#### API

```typescript
retainNumberFourDecimal(78.79202); // 78.792
retainNumberFourDecimal(78.79212); // 78.7921
retainNumberFourDecimal(78.79218); // 78.7922
```

#### 参数

| 参数   | 说明             | 类型                                                          | 默认值 |
| ------ | ---------------- | ------------------------------------------------------------- | ------ |
| target | DOM 节点或者 ref | `Element` \| `(() => Element)` \| `MutableRefObject<Element>` | -      |

#### 返回值

| 参数 | 说明           | 类型                                             | 默认值                                                                    |
| ---- | -------------- | ------------------------------------------------ | ------------------------------------------------------------------------- |
| size | DOM 节点的尺寸 | `{ width: number, height: number } \| undefined` | `{ width: target.clientWidth, height: target.clientHeight } \| undefined` |
