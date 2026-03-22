import { useQuery } from '@slt/net-query';
import { customFieldList } from '@slt/services';
import type { FieldCustomBusinessType } from '@slt/utils';
import { useEffect } from 'react';

export const useFetchFieldCustomSettingData = (
  businessType: FieldCustomBusinessType,
) => {
  const { data, isFirstLoading, isLoading, reload } = useQuery(
    customFieldList({ businessType }),
    {
      queryOptions: {
        enabled: false,
      },
    },
  );

  useEffect(() => {
    void reload();
  }, [reload]);

  return {
    data: data ?? [],
    isFirstLoading,
    isLoading,
    reload,
  };
};
