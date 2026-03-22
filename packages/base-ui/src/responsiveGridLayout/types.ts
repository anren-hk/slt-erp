import type { CommonRecord } from '@slt/base-utils';
import type { CSSProperties, ReactNode, RefObject } from 'react';

export type ResponsiveGridLayoutProps<DataType extends CommonRecord> = Omit<
  JSX.IntrinsicElements['div'],
  'children'
> & {
  containerClassName?: string;
  containerStyle?: CSSProperties;
  gridClassName?: string;
  footerContainerStyle?: CSSProperties;
  dataSource: Array<DataType> | undefined;
  /** item间距，不需要间距可以传0（不要在样式中传入gap，会被覆盖） */
  itemGap?: number;
  /** 如果dataSource数量不足以展示一排，是否用空白来补全（默认true，请在storybook查看演示） */
  complementWhenInsufficient?: boolean;
  /** 渲染item */
  renderItem: (payload: {
    record: DataType;
    /** 将itemWidth传入每个item */
    width: number;
  }) => ReactNode;
  /** 列唯一字段 */
  rowKey: string | ((item: DataType, index: number | undefined) => string);
  /** 顶部内容 */
  header?: ReactNode;
  /** 底部内容 */
  footer?: ReactNode;
  /** 预估item高度，用于新增item高度初始化（需大于0） */
  estimateHeight?: number;
  /** 预渲染item数量（默认5） */
  overscan?: number;
  /** 列表加载中 */
  isLoading?: boolean;
} & ResponsiveGridLayoutConditionalProps;

export type UseResponsiveItemWidthProps = {
  /** 父容器的ref */
  containerRef: RefObject<HTMLElement>;
  /** item之间的间距 */
  gap?: number;
} & ResponsiveGridLayoutConditionalProps;

export type UseResponsiveItemWidthReturn = {
  /** 计算后的item宽度 */
  itemWidth: number;
};

export type ResponsiveGridLayoutConditionalProps =
  | {
      /** 每个item最小的宽度 */
      minItemWidth: number;
      /** 每行固定列数，若传入且大于0则按照固定列数渲染，否则自动计算列数 */
      columnsCount?: undefined;
    }
  | {
      /** 每行固定列数，若传入且大于0则按照固定列数渲染，否则自动计算列数 */
      columnsCount: number;
      /** 每个item最小的宽度 */
      minItemWidth?: undefined;
    };
