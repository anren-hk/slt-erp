import type { CascaderProps } from '@slt/base-ui';
import type { RegionTreeOption } from '@slt/biz-ui';
import type { ReactElement } from 'react';

export type AddressInputSelectModalProps = {
  value?: RegionTreeOption[][];
  onChange?: (value?: RegionTreeOption[][]) => void;
} & Omit<SelectAddressModalProps, 'trigger'>;

export type SelectAddressModalProps = {
  /**省、市、区 */
  type?: 'province' | 'city' | 'district';
  /**
   * 返回数据层级
   * @description 默认返回省市区三级数据;1:省;2:市;3:区
   * @default 3
   */
  level?: number;
  /**默认值 */
  defaultValue?: RegionTreeOption[][];
  /**弹窗标题
   * @default 选择区域
   */
  title?: string;
  /**级联组件属性 */
  cascaderProps?: CascaderProps;
  /** 弹窗按钮 */
  trigger: (onClick: () => void) => ReactElement;
  handleSelected?: (value: RegionTreeOption[][]) => void;
};
