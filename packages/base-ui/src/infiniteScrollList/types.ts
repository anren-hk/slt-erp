import type { CommonRecord } from '@slt/base-utils';
import type { TableRequestConfig } from '@slt/biz-ui';
import type { CSSProperties, ReactNode } from 'react';

export type InfiniteScrollListProps<DataType extends CommonRecord> = {
  className?: string;
  style?: CSSProperties;
  listClassName?: string;
  containerClassName?: string;
  containerStyle?: CSSProperties;
  /** 请求配置 */
  requestConfig: TableRequestConfig<DataType>;
  /** 渲染列表项 */
  renderItem: (record: DataType) => ReactNode;
  /** 列表头部，滚动时会吸顶 */
  header?: ReactNode;
  /** 列表底部，始终保持在最后一项之后 */
  footer?: ReactNode;
  /** 预估item高度，用于新增item高度初始化（需大于0） */
  estimateHeight?: number;
  /** 翻页请求的数据量 */
  pageSize?: number;
  /** 触发请求时，距离底部的最小距离 */
  threshold?: number;
  /** 列表项之间的间距 */
  gap?: number;
  /** 预渲染item数量 */
  overscan?: number;
};
