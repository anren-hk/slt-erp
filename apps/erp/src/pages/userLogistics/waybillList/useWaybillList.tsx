import { useCallback, useEffect, useState } from 'react';
import { useMutation } from '@slt/net-query';

import {
  tmsEnableUserLogisticsWaybill,
  tmsQueryUserLogisticsWaybill,
} from '@slt/services';
import { msgSuccess } from '@slt/base-ui';
import type { WaybillListProps } from '../types';
export const useWaybillList = (props: WaybillListProps) => {
  const { userLogisticsId, ...rest } = props;
  const [dataSource, setDataSource] = useState([]);

  const { mutate: queryUserLogisticsWaybill, isMutating: loading } =
    useMutation(tmsQueryUserLogisticsWaybill);

  const { mutate: enableUserLogisticsWaybill } = useMutation(
    tmsEnableUserLogisticsWaybill,
  );

  const getUserLogisticsWaybill = useCallback(
    async (userLogisticsId: string) => {
      const res = await queryUserLogisticsWaybill(userLogisticsId);
      if (res.success && res.data) {
        setDataSource(res.data);
      }
    },
    [queryUserLogisticsWaybill],
  );
  const onReset = useCallback(() => {
    setDataSource([]);
  }, []);

  useEffect(() => {
    if (userLogisticsId) {
      getUserLogisticsWaybill(userLogisticsId);
    } else {
      onReset();
    }
  }, [getUserLogisticsWaybill, onReset, userLogisticsId]);

  const onReload = useCallback(() => {
    if (userLogisticsId) {
      getUserLogisticsWaybill(userLogisticsId);
    }
  }, [getUserLogisticsWaybill, userLogisticsId]);

  /**启用禁用 */
  const onEnable = useCallback(
    async (id: string, enable: boolean) => {
      const params = {
        id,
        enable,
      };
      const res = await enableUserLogisticsWaybill(params);
      if (res.success) {
        msgSuccess('操作成功');
        onReload();
      }
    },
    [enableUserLogisticsWaybill, onReload],
  );

  return {
    ...rest,
    loading,
    dataSource,
    onEnable,
    onReload,
  };
};
