import type { YTRequest } from '@slt/net';
import type { SelectProps as AntdSelectProps } from 'antd';
import type { ReactNode } from 'react';
import type { AuthId } from '../../hooks/useAuthProps';

export interface IOption {
  label: string;
  value: string | number;
  disabled?: boolean;
  [key: string]: string | number | boolean | undefined;
}

export interface StrOption {
  label: string;
  value: string;
  [key: string]: string;
}

export type ApiSelectProps = Partial<AntdSelectProps> & {
  authId?: AuthId;
  request: (
    par: Record<string, number | string | undefined>,
  ) => YTRequest<any[]>;
  /**
   * 一般而言 request 是惰性的，params 修改会触发 request 的重新请求
   */
  params?: Record<
    string,
    number | string | undefined | boolean | Array<string | number>
  >;
  /** 空数据的显示文案
   * @default 没有更多了
   */
  emptyText?: string;
  /** 是否手动执行
   * @default false
   */
  manual?: boolean;
  /**
   * 对下拉option对象数据解析key
   * @default label|value
   */
  fieldNames?: {
    key?: string;
    label?: string;
    value?: string;
    searchKey?: string;
    currentPage?: string;
  };
  /** 自定义 option */
  customizeOptions?: (
    data: IOption[],
    params?: Record<string, number | string | undefined | boolean>,
  ) => ReactNode;
  /** Antd Select选择器 Props */
  fieldProps?: AntdSelectProps;
  /** 搜索 key */
  searchKey?: string;
  /** 下拉框额外节点 */
  extraNode?: ReactNode;
  /** 依赖字段，依赖字段有值才查询 */
  dependenceFields?: string[];
  /***展示选中全部 */
  showAllCheck?: boolean;
  /***全选文案 */
  allCheckText?: string;
  /**
   * 返回值指定属性
   */
  responsePath?: string | string[];
  /**抛出options */
  getOptions?: (data: IOption[]) => void;
  /** 处理返回数据 */
  transformData?: (data: unknown) => IOption[];
};

export type PaginationParams = {
  pageSize: number;
  searchKey?: string;
  [key: string]: any;
};
