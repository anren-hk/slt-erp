import { useCallback, useRef, useState } from 'react';
import { msgWarn } from '@slt/base-ui';
import { type CommonRecord } from '@slt/base-utils';
import { useTabRefresh } from '@/hooks/useTabRefresh';
import { useQuery } from '@slt/net-query';
import { omsSaleOrderEnumsSelectInput } from '@slt/services';
import { useNavigateTabSearchParams } from '@/hooks/bizHooks';
import type { QueryFormValues } from '../types/QueryFromValues';

export const useOrderList = () => {
  const [totalNumber, setTotalNumber] = useState(0);

  const queryParamsRef = useRef<QueryFormValues>();

  const { tableRef, form } = useNavigateTabSearchParams();

  /**订单所有枚举 */
  const { data: orderEnums } = useQuery(omsSaleOrderEnumsSelectInput());

  useTabRefresh({
    refreshFunc: () => {
      onReload();
    },
  });

  const onReload = useCallback(() => {
    tableRef?.current?.reload();
  }, [tableRef]);

  const beforeSearchData = useCallback((params: QueryFormValues) => {
    const { lastSyncTime, ...rest } = params;
    const newParams = {
      ...rest,
    };
    queryParamsRef.current = newParams;
    return newParams;
  }, []);

  const beforeListData = useCallback(
    (dataSource: CommonRecord[], res: CommonRecord) => {
      const { total } = res;
      setTotalNumber(total);
      return dataSource;
    },
    [],
  );

  /**获取当前勾选数据 */
  const getCheckedRows = useCallback(
    (isSingle = false) => {
      const obj = tableRef.current?.getSelectedRows();
      if (obj?.selectedRowKeys?.length) {
        if (isSingle && obj?.selectedRowKeys?.length > 1) {
          msgWarn('请勾选一个订单');
          return;
        }
        return obj;
      } else {
        return {
          selectedRowKeys: [],
          selectedRows: [],
        };
      }
    },
    [tableRef],
  );

  return {
    form,
    tableRef,
    queryParams: queryParamsRef.current,
    orderEnums,
    totalNumber,
    onReload,
    beforeSearchData,
    beforeListData,
    getCheckedRows,
  };
};
