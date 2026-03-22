import type { RawValue } from '@slt/utils';
import type { TagProps } from 'antd';

export type TagGroupProps = {
  className?: string;
  value?: Array<TagGroupData>;
  /** 单行展示（默认为true） */
  oneLine?: boolean;
  /** 颜色 */
  color?: TagProps['color'];
  /** 标签间距 */
  gap?: number;
  /** 是否可以删除标签（默认为false） */
  closable?: boolean;
  /** 删除标签后的回调 */
  onChange?: (newList: Array<TagGroupData>, closed: TagGroupData) => void;
};
export type TagGroupData = {
  label: string;
  key: RawValue;
};
