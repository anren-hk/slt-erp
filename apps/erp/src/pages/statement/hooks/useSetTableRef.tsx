import type { CommonRecord } from '@slt/base-utils';
import type { BizTableRef } from '@slt/biz-ui';
import { useCallback, useEffect, useState } from 'react';

type UseSetTableRefOptions<T extends CommonRecord, P extends CommonRecord> = {
  tableRef: React.MutableRefObject<BizTableRef<T> | null>;
  formRequest: (params: P) => void;
  initRequest: (params?: P) => void;
};

export const useSetTableRef = <T extends CommonRecord, P extends CommonRecord>({
  tableRef,
  formRequest,
  initRequest,
}: UseSetTableRefOptions<T, P>) => {
  const [requestParams, setRequestParams] = useState<P>();

  const setTableRefValues = useCallback(() => {
    tableRef.current = {} as BizTableRef<T>;

    tableRef.current.reload = () => {
      if (requestParams) {
        formRequest(requestParams);
      } else {
        initRequest();
      }
    };
  }, [tableRef, formRequest, requestParams, initRequest]);

  useEffect(() => {
    setTableRefValues();
  }, [setTableRefValues]);

  return {
    setRequestParams,
  };
};
