import { useCallback, useRef, useState } from 'react';
import { useMutation } from '@slt/net-query';
import type { CommonRecord } from '@slt/base-utils';
import type { BizTableRef } from '@slt/biz-ui';
import { msgSuccess } from '@slt/base-ui';
import type { UserLogisticsDTO } from '@slt/services';
import {
  tmsBatchOnEnableUserLogistics,
  tmsOnEnableUserLogistics,
} from '@slt/services';
import type { WaybillListRef } from '../types';

export const useUserLogisticsList = () => {
  const [selectedRow, setSelectedRow] = useState<UserLogisticsDTO | null>(null);

  const tableRef = useRef<BizTableRef<UserLogisticsDTO>>(null);
  const waybillListRef = useRef<WaybillListRef>(null);

  const { mutate: onEnableUserLogistics } = useMutation(
    tmsOnEnableUserLogistics,
  );

  const { mutate: onBatchEnable } = useMutation(tmsBatchOnEnableUserLogistics);

  const beforeListData = useCallback(
    (dataSource: UserLogisticsDTO[], res: CommonRecord) => {
      const { list } = res;
      setSelectedRow(list?.length ? list[0] : undefined);
      return dataSource;
    },
    [],
  );

  const onReload = useCallback(() => {
    tableRef.current?.reload();
  }, [tableRef]);

  /**启用禁用 */
  const onEnable = useCallback(
    async (id: string, enable: boolean) => {
      const params = {
        id,
        enable,
      };
      const res = await onEnableUserLogistics(params);
      if (res.success) {
        msgSuccess('操作成功');
        onReload();
      }
    },
    [onEnableUserLogistics, onReload],
  );

  const onWaybillListReload = useCallback(() => {
    return waybillListRef?.current?.onWaybillListReload();
  }, []);

  const onRowClick = useCallback((record: any) => {
    setSelectedRow(record);
  }, []);

  return {
    tableRef,
    waybillListRef,
    selectedRow,
    beforeListData,
    onBatchEnable,
    onEnable,
    onReload,
    onWaybillListReload,
    onRowClick,
  };
};
