import { useCallback } from 'react';

type Props<RecordType> = {
  dataSource?: readonly RecordType[];
};

/**批量复制列 */
export const useBatchCopy = <RecordType>(props: Props<RecordType>) => {
  const { dataSource } = props;

  const getColumnData = useCallback(
    async (key?: React.Key) => {
      if (dataSource?.length && key) {
        const list = dataSource
          ?.map((item) => item[key as keyof typeof item])
          ?.filter(Boolean);
        return list?.join('\n');
      }
      return '';
    },
    [dataSource],
  );

  return {
    getColumnData,
  };
};
