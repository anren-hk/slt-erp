import { useCallback, useState } from 'react';

export const useSelectAndHoverRow = () => {
  /** 当前选中的key */
  const [selectedRowKeyIndex, setSelectedRowKeyIndex] = useState<
    number | undefined
  >(0);

  const [hoverRowKeyIndex, setHoverRowKeyIndex] = useState<number | undefined>(
    undefined,
  );

  const onSelectedRowKeyIndex = useCallback((index?: number) => {
    setSelectedRowKeyIndex(index);
  }, []);

  const onHoverRowKeyIndex = useCallback((index?: number) => {
    setHoverRowKeyIndex(index);
  }, []);

  const onMouseEnter = useCallback((index?: number) => {
    setHoverRowKeyIndex(index);
  }, []);

  const onMouseLeave = useCallback(() => {
    setSelectedRowKeyIndex(undefined);
  }, []);

  return {
    selectedRowKeyIndex,
    hoverRowKeyIndex,
    onMouseEnter,
    onMouseLeave,
    onSelectedRowKeyIndex,
    onHoverRowKeyIndex,
  };
};
