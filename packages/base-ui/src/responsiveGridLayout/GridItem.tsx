import type { CommonRecord } from '@slt/base-utils';
import { memo } from 'react';

type GridItemProps<DataType extends CommonRecord> = {
  item: DataType;
  width: number;
  renderItem: (payload: { record: DataType; width: number }) => React.ReactNode;
  measureRef: (el: HTMLElement | null) => void;
};

const GridItemContent = memo(
  <DataType extends CommonRecord>(props: GridItemProps<DataType>) => {
    const { item, width, renderItem, measureRef } = props;

    return (
      <div
        className="transition-transform duration-200 ease-in-out"
        ref={measureRef}
      >
        {renderItem({ record: item, width })}
      </div>
    );
  },
);

/**
 * @description 响应式栅格布局项
 * @author anye
 * @date 2024-12-04
 */
export const GridItem = memo(GridItemContent) as <
  DataType extends CommonRecord,
>(
  props: GridItemProps<DataType>,
) => ReturnType<typeof GridItemContent>;
