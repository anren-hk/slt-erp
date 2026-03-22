import type { RawValue } from '@slt/utils';
import type { CSSProperties } from 'react';

export type IconListProps = {
  className?: string;
  itemWrapperClassName?: string;
  list: Array<IconListData> | undefined;
  /** 图标大小 */
  iconSize?: number;
  /** 圆角大小 */
  borderRadius?: CSSProperties['borderRadius'];
  /** item间距 */
  gap?: CSSProperties['gap'];
};

export type IconListData = {
  label?: string;
  src: string | undefined;
  /** 唯一id */
  key: RawValue;
  onClick?: () => void;
};
