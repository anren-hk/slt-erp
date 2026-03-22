import { useCallback, useEffect, useRef, useState } from 'react';
import { msgSuccess } from '@slt/base-ui';
import type { BizTableRef } from '@slt/biz-ui';
import type { CommonRecord } from '@slt/base-utils';
import { enablePlatformType, queryPlatformTypeEnum } from '@slt/services';
import type { Options } from '../types';

export const usePlatformTypeList = () => {
  /**对接类型 */
  const [dockingTypeList, setDockingTypeList] = useState<Options[]>([]);
  /**授权类型 */
  const [authTypeList, setAuthTypeList] = useState<Options[]>([]);

  const tableRef = useRef<BizTableRef<CommonRecord>>(null);

  useEffect(() => {
    getPlatformTypeEnum();
  }, []);

  const getPlatformTypeEnum = async () => {
    const res = await queryPlatformTypeEnum();
    if (res.data) {
      const { authType, dockingType } = res.data;
      setAuthTypeList(authType);
      setDockingTypeList(dockingType);
    }
  };

  /**启用禁用 */
  const onEnable = async (id: string, value: boolean) => {
    const params = {
      id,
      enable: Number(value),
    };
    const res = await enablePlatformType(params);
    if (res.success) {
      msgSuccess('操作成功');
      onReload();
    }
  };

  const onReload = useCallback(() => {
    tableRef.current?.reload();
  }, [tableRef]);

  return {
    tableRef,
    dockingTypeList,
    authTypeList,
    onEnable,
    onReload,
  };
};
