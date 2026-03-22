import type { RawValue } from '@slt/utils';
import type { MarketQueryBaseOption } from './MarketQuery.type';

export type MarketQueryPopoverProps = {
  item: MarketQueryPopoverItem;
  value?: RawValue | [RawValue];
  onChange?: (newVal: RawValue) => void;
};

export type MarketQueryPopoverItem = {
  label: string;
  name: string;
  /** 默认选项，与其他选项互斥 */
  defaultLabel?: string;
  options: Array<MarketQueryBaseOption>;
};
