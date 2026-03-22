已弃用，使用以下替代：

- @slt/base-utils-universal
- @slt/base-utils-web
- @slt/base-utils-taro
- @slt/base-utils-rn

---

# utils

## 用法

### 安装

```shell
pnpm i @slt/base-utils
```

### 使用

```typescript
import { convertYuanToFen } from '@slt/base-utils';

...
const price = convertYuanToFen(15);
// price = 1500
...
```

## 文档

### number

### hooks

#### useAddToHomeScreenPrompt

##### 功能

- [x] 判断是否安装了 PWA 程序
- [x] 手动提示用户安装 PWA 程序到桌面

##### 使用

> [PWA 接入指南](https://git.bookln.cn/xingdeng/xingdeng-web/blob/main/document-assistant/docs/PWA%20%E6%8E%A5%E5%85%A5%E6%8C%87%E5%8D%97.md)

```typescript
import { useAddToHomeScreenPrompt } from '@slt/base-utils';

const { showAddPWAIfNeeded, promptToInstall } = useAddToHomeScreenPrompt();

// showAddPWAIfNeeded: boolean 可用来进行手动安装 PWA 按钮的条件渲染
// promptToInstall: () => Promise<void> 用于手动触发浏览器的 PWA 安装提示
```

### props

#### XOR

```typescript
export type XOR<T, U> = T | U extends object
  ? (Without<T, U> & U) | (Without<U, T> & T)
  : T | U;
```

属性只能是 T 或者 U 中的一个。

> [使用示例](https://git.bookln.cn/frontend/shared/blob/master/packages/error-boundary/src/GlobalErrorBoundary.tsx)

#### TOR

```typescript
export type TOR<T, U, V> = T | U | V extends object
  ?
      | (Without<T, V> & Without<U, V> & V)
      | (Without<T, U> & Without<V, U> & U)
      | (Without<U, T> & Without<V, T> & T)
  : T | U | V;
```

属性只能是 T 或者 U 或者 V 中的一个。

> [使用示例](https://git.bookln.cn/frontend/shared/blob/master/packages/upload/src/YTUpload.tsx)
