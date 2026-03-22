import type { RawValue } from '@slt/utils';
import type { ReactNode } from 'react';
import type { MarketQueryBaseOption } from './MarketQuery.type';

export type MarketQueryCheckableProps = {
  value?: Array<RawValue>;
  /** 候选项 */
  items: Array<MarketQueryCheckableItem>;
  /** 默认选项，与其他选项互斥 */
  defaultLabel?: string;
  /** 选择模式（默认`multiple`） */
  mode?: MarketQueryCheckableMode;
  /** 自定义渲染选项 */
  renderOption?: (option: MarketQueryCheckableItem) => ReactNode;
  onChange?: (newVals: Array<RawValue> | undefined) => void;
};

export type MarketQueryCheckableItem = MarketQueryBaseOption & {
  /** 是否可以反选（默认true，默认选项不可反选） */
  canUncheck?: boolean;
};

export type MarketQueryCheckableMode = 'single' | 'multiple';

export type MarketQueryCheckableType = 'tag' | 'popover';
