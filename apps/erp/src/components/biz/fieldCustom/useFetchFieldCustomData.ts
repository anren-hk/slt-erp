import { useQuery } from '@slt/net-query';
import { customFieldList } from '@slt/services';
import type { FieldCustomBusinessType } from '@slt/utils';

export const useFetchFieldCustomData = (
  businessType: FieldCustomBusinessType,
) => {
  const { data, isFirstLoading, isLoading, reload } = useQuery(
    customFieldList({ businessType, show: true }),
  );

  return {
    data: data ?? [],
    isFirstLoading,
    isLoading,
    reload,
  };
};
