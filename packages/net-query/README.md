# `@slt/net-query`

> 1. 需要在App最外层包裹`NetQueryProvider`
> 2. `NetQueryProvider`需接收一个`INetworking`实例，由项目各自创建后传入

## `useQuery`

`useQuery`用于声明一个可主动触发、返回请求数据的hook。该hook可依赖外部参数，会根据外部参数的变动重新请求。

> `useQuery` = `useEffect` + `container.net().fetch()` + `useState`

### 传入构造完毕的`YTRequest`，当参数变化时（例如这里的`userId`），会触发`useQuery`的重新请求

```tsx
const [userId, setUserId] = useState<number>();

const { data, isLoading } = useQuery(xxxApi({ userId }));
```

### 顺序调用时，如果后面的请求需要依赖前面请求的返回值，有两种解决方案

```tsx
const [userId, setUserId] = useState<number>();

const { data: data1 } = useQuery(xxxApi({ userId }));

// 1. 请求传入`null`，则不会触发请求
const { data: data2 } = useQuery(data1?.id ? yyyApi({ id: data1.id }) : null);

// 2. `queryOptions`中的`enabled`为`false`时，不会触发请求
const { data: data3 } = useQuery(zzzApi({ id: Number(data1?.id) }), {
  queryOptions: { enabled: !!data1?.id },
});
```

## `useMutation`

`useMutation`用于声明一个手动调用的、希望直接拿到返回值的接口。该hook不依赖外部参数，仅用于手动传参调用。

> - `useMutation`可直接代替生成`container.net().fetch()`的方法
> - `mutate`方法若需重命名，请尽量遵循"mutate+方法名"的规范，如`mutateAddUser`

### 传入`YTRequest`构造方法（如直接从`@yunti-private/api-xxx`中引入的方法）

```tsx
import { platformControlConfApiBatchDelLimitPrice } from '@yunti-private/api-slt';

const { mutate: mutateDelLimitPrice } = useMutation(
  platformControlConfApiBatchDelLimitPrice,
  {
    mutationOptions: {
      onSuccess: (data, params) => {
        // 成功回调
        console.log(data, params);
      },
      onMutate: (params) => {
        // 触发请求时的回调
        console.log(params);
      },
      onSettled: (data, params, error) => {
        // 完成请求后的回调（无论成功或失败）
        console.log(data, params, error);
      },
      onError: (error, params) => {
        // 失败回调
        console.log(error, params);
      },
    },
  },
);

return (
  <Button
    onClick={async () => {
      const { success } = await mutateDelLimitPrice({ skuIds });
      if (success) {
        MsgSuccess('操作成功');
      }
    }}
  >
    清空限价
  </Button>
);
```

### `useMutation`返回一个`data`，用于获取最后一次请求成功时返回的数据

```tsx
const { data, mutate } = useMutation(xxxApi);

return <span>上次请求结果: {data}</span>;
```

## 用例

### 使用`useQuery`返回的`reload`进行刷新操作

> 多用于执行刷新操作的地方与`useQuery`距离很进，可以直接传递和使用`reload`方法

```tsx
// 列表数据
const { data: dataSource, reload } = useQuery(listDataApi({ id }));

// 新增用户操作
const { mutate: mutateAddUser } = useMutation(addUserApi, {
  mutationOptions: {
    onSuccess: (data, params) => {
      // 新增成功后刷新列表
      reload();
    },
    onError: (error, params) => {
      message.error('请求失败');
    },
  },
});
```

### 使用`useQuery`返回的`queryKey`进行刷新操作

> 多用于执行刷新操作的地方与`useQuery`距离很远，可以事先保存该次请求的`queryKey`，然后在其他地方使用`queryClient`进行刷新
> 注意：保存`queryKey`的地方需保证与`useQuery`返回的`queryKey`同步，如使用`redux`或`zustand`，否则原`queryKey`更新后，则之前保存的无法使用

```tsx
// 列表数据
const { data: dataSource, queryKey } = useQuery(listDataApi({ id }));

// 新增用户操作
const { mutate: mutateAddUser } = useMutation(addUserApi, {
  mutationOptions: {
    onSuccess: (data, params) => {
      // 新增成功后刷新列表
      reload();
    },
    onError: (error, params) => {
      message.error('请求失败');
    },
  },
});

const queryClient = useQueryClient();

const reload = useCallback(() => {
  // 将该queryKey对应的请求数据作废（aka触发接口重新调用）
  queryClient.invalidateQueries({ queryKey });
}, [queryClient, queryKey]);
```
