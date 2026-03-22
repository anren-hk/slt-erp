import type { RawValue } from '@slt/utils';
import { isNil } from 'lodash-es';
import type { MarketQueryBaseOption } from './MarketQuery.type';
import type { MarketQueryCheckableItem } from './MarketQueryCheckable.type';
import type { MarketQueryPopoverItem } from './MarketQueryPopover.type';

/** 处理选中数据,返回标准化的选项数组 */
export const getSelectedOptions = (
  selectedData: Array<RawValue> | RawValue | undefined,
  items: Array<MarketQueryCheckableItem | MarketQueryPopoverItem>,
  type: 'default' | 'popover',
  name?: string,
): Array<MarketQueryBaseOption> | undefined => {
  if (isNil(selectedData)) {
    return undefined;
  }

  const isArrayData = Array.isArray(selectedData);
  const selectedValues = isArrayData ? selectedData : [selectedData];

  if (type === 'default') {
    const defaultItems = items as Array<MarketQueryCheckableItem>;
    return selectedValues
      .map((val) => defaultItems.find((r) => r.value === val))
      .filter((r): r is MarketQueryBaseOption => !isNil(r?.value));
  }

  const popoverItems = items as Array<MarketQueryPopoverItem>;
  return popoverItems.reduce((acc: Array<MarketQueryBaseOption>, cur) => {
    const { options = [] } = cur;
    const matchedOptions = selectedValues
      .map((val) => options.find((r) => r.value === val))
      .filter(
        (r): r is MarketQueryBaseOption =>
          !isNil(r) && (!name || cur.name === name),
      );
    return [...acc, ...matchedOptions];
  }, []);
};
