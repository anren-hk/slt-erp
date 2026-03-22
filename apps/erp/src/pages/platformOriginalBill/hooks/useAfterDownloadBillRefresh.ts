import { useTabSearch } from '@/store/system';
import type { CommonRecord } from '@slt/base-utils';
import type { BizTableRef } from '@slt/biz-ui';
import { useEffect } from 'react';

export const useAfterDownloadBillRefresh = <T extends CommonRecord>(
  tableRef: React.RefObject<BizTableRef<T>>,
) => {
  const { tabSearch } = useTabSearch<{
    _t?: number;
  }>();

  useEffect(() => {
    if (tabSearch?._t) {
      tableRef.current?.reload();
    }
  }, [tabSearch?._t, tableRef]);
};
