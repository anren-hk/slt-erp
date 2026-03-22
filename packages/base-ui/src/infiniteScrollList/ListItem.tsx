import type { CommonRecord } from '@slt/base-utils';
import { memo } from 'react';

type ListItemProps<DataType extends CommonRecord> = {
  item: DataType;
  index: number;
  gap: number;
  renderItem: (item: DataType) => React.ReactNode;
  measureRef: (el: HTMLElement | null) => void;
};

const ListItemContent = memo(
  <DataType extends CommonRecord>(props: ListItemProps<DataType>) => {
    const { item, index, gap, renderItem, measureRef } = props;

    return (
      <div
        ref={measureRef}
        style={{
          marginTop: index ? gap : 0,
        }}
        className="transition-transform duration-200 ease-in-out"
      >
        {renderItem(item)}
      </div>
    );
  },
);

/**
 * @description 无限滚动列表项
 * @author anye
 * @date 2024-12-04
 */
export const ListItem = memo(ListItemContent) as <
  DataType extends CommonRecord,
>(
  props: ListItemProps<DataType>,
) => ReturnType<typeof ListItemContent>;
