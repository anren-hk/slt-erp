import type { RawValue } from '@slt/utils';
import type { defaultGoodsCategoryField } from './constants';
import type { MarketQueryCheckableProps } from './MarketQueryCheckable.type';
import type { MarketQueryPopoverItem } from './MarketQueryPopover.type';

export type MarketQueryProps = {
  /** 是否展示顶部筛选结果 default: true */
  showSearchResult?: boolean;
  list: Array<MarketQueryListData>;
  /** 预设items */
  presets?: Array<MarketQueryPreset>;
  /** 商品类目字段名 */
  goodsCategoryField?: string;
  initialValue?: MarketQuerySelectedValue;
  /** 筛选tag字体是否12px
   * @default false
   */
  tagSmallFont?: boolean;
  /** 数据变动 */
  onChange?: (newVals: MarketQuerySelectedValue) => void;
  /** 交互选中 */
  onSelect?: (newVals: MarketQuerySelectedValue) => void;
};

export type MarketQueryListData = {
  /** FormItem的`label` */
  label: string;
} & (
  | {
      /** 点击选择 or 气泡选择 */
      type: 'default';
      /** FormItem的`name` */
      name: string;
      /** 初始选中的数据 */
      initialValue?: Array<RawValue>;
      /** 默认选项的value，会与其他选项互斥 */
      defaultLabel?: string;
      items: MarketQueryCheckableProps['items'];
      mode?: MarketQueryCheckableProps['mode'];
      renderOption?: MarketQueryCheckableProps['renderOption'];
    }
  | {
      /** 点击选择 or 气泡选择 */
      type: 'popover';
      items: Array<MarketQueryPopoverItem>;
    }
);

export type MarketQueryPreset = '商品类目';

export type MarketQueryBaseOption = {
  label: string;
  value: RawValue;
};

export type MarketQuerySelectedValue = Record<
  string,
  Array<RawValue> | undefined
>;

export type MarketQueryRef = {
  resetFields: () => void;
};

export type IFormValue = Array<RawValue> | RawValue;
