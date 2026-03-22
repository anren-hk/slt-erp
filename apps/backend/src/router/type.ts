import type { UserType } from '@slt/utils';
import type { LazyExoticComponent } from 'react';

export type Page = {
  /** 主要用于页面的权限控制 */
  authId?: number;
  /** 当前页面的名称 */
  name: string;
  /** 页面路径，用于用路由访问 */
  route: string;
  /** 配置组件 lazy(()=>import(组件路径)) */
  component: LazyExoticComponent<() => JSX.Element>;
  /** 新增页面路径 */
  addRoute?: string;
  /** 新增页面需要排除的用户类型 */
  excludeTenantType?: UserType[];
  /** 新增页面的权限控制 */
  addRouteAuthId?: string;
};
