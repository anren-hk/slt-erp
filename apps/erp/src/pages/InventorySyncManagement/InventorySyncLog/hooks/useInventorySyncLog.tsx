import { useCallback } from 'react';
import { useTabRefresh } from '@/hooks/useTabRefresh';
import { useNavigateTabSearchParams } from '@/hooks/bizHooks';
import { type CommonRecord } from '@slt/base-utils';
export const useInventorySyncLog = () => {
  const { tableRef, form } = useNavigateTabSearchParams();

  useTabRefresh({
    refreshFunc: () => {
      onReload();
    },
  });

  const onReload = useCallback(() => {
    tableRef?.current?.reload();
  }, [tableRef]);

  const beforeSearchData = useCallback((params: CommonRecord) => {
    const { lastSyncTime, ...rest } = params;
    return {
      ...rest,
    };
  }, []);

  return {
    form,
    tableRef,
    onReload,
    beforeSearchData,
  };
};
