import { useCallback, useEffect, useState } from 'react';
import { msgSuccess } from '@slt/base-ui';
import { tmsQueryProductTypeList, tmsOnEnableProductType } from '@slt/services';
import type { ProductTypeListProps } from '../types';
export const useProductTypeList = (props: ProductTypeListProps) => {
  const { logisticsResourcesId, waybillCodeId, ...rest } = props;

  const [dataSource, setDataSource] = useState([]);

  const getDataSource = useCallback(async (waybillCodeId: string) => {
    const res = await tmsQueryProductTypeList(waybillCodeId);
    if (res.success) {
      setDataSource(res?.data || []);
    }
  }, []);

  const onReset = useCallback(() => {
    setDataSource([]);
  }, []);

  useEffect(() => {
    if (waybillCodeId) {
      getDataSource(waybillCodeId);
    } else {
      onReset();
    }
  }, [getDataSource, onReset, waybillCodeId]);

  const onReload = useCallback(() => {
    if (waybillCodeId) {
      getDataSource(waybillCodeId);
    }
  }, [getDataSource, waybillCodeId]);

  /**启用禁用 */
  const onEnable = useCallback(
    async (id: string, value: boolean) => {
      const params = {
        id,
        enable: Number(value),
      };
      const res = await tmsOnEnableProductType(params);
      if (res.success) {
        msgSuccess('操作成功');
        onReload();
      }
    },
    [onReload],
  );

  return {
    logisticsResourcesId,
    waybillCodeId,
    dataSource,
    onReload,
    onEnable,
    ...rest,
  };
};
