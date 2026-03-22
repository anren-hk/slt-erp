import { useQuery } from '@slt/net-query';
import { basicPlatformRolloutSupportTypes } from '@slt/services';
import { useMemo } from 'react';

export const usePlatformSort = () => {
  const { data: platformTypeList, isFirstLoading } = useQuery(
    basicPlatformRolloutSupportTypes(),
  );

  const sortList = useMemo(() => {
    return platformTypeList?.map((item) => item.key) ?? [];
  }, [platformTypeList]);

  return {
    isLoading: isFirstLoading,
    sortList,
  };
};
