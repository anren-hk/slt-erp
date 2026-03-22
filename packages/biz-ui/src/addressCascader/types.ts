import type { CascaderProps } from '@slt/base-ui';
import type { RawValue } from '@slt/utils';
import type { CommonRecord } from '@slt/base-utils';

export type AddressCascaderProps = {
  /**是否需要移除"全国"节点
   * @default true
   */
  removeTopNode?: boolean;
  /**
   * [{label:'成都市',value:'001'}]
   * @default true
   */
  labelInValue?: boolean;
  /** 最多可选择的层级数 */
  maxLevel?: number;
  onChange?: (
    value:
      | { label: string; value: string | number }[]
      | string[]
      | number[]
      | undefined,
  ) => void;
} & CascaderProps;

export type AddressCascaderRef = {
  onManualTriggerEcho: (value: Array<RawValue | null | CommonRecord>) => void;
};
