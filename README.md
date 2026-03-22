# 书链通项目

## 书链通ERP

### 权限点配置文档

- 权限配置文件: apps/erp/src/constants/authids.ts
- 使用hook:

```
方案一：
import {useAuthProps} form '@slt/base-ui'
const { hasAuth: addPermission } = useAuthProps({
    authId: AfterSaleAutoPermissionEnum.创建,
});
方案二：
import { useAuthCheckMap } from '@/hooks/useAuthCheckMap';
const { authCheckMap } = useAuthCheckMap();
//使用权限
authCheckMap.staffInfo.setLoginOpen
```

### 常用枚举

- 订单类型枚举

### 常用方法

## 运营管理后台
