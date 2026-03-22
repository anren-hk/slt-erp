import type { FlexProps } from 'antd';
import type { TitleProps } from '../typography/Typography';

export type PartitionProps = Omit<FlexProps, 'title'> & {
  children: React.ReactNode;
  /** children包裹容器 */
  wrapperClassName?: string;
  /** 文字样式 */
  titleClassName?: string;
  /** 标题 */
  title: React.ReactNode;
  /**额外节点 */
  extraNode?: React.ReactNode;
  /** title与extraNode对齐方式
   * @default space-between
   */
  titleJustify?: React.CSSProperties['justifyContent'];
  /** 标题层级 */
  level?: TitleProps['level'];
  /** 加载蒙层 */
  loading?: boolean;
};
