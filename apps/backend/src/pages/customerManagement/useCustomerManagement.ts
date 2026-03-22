import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import type { BizTableRef } from '@slt/biz-ui';
import { useMutation } from '@slt/net-query';
import {
  customerManageEnable,
  type BossCustomerManagePageVO,
} from '@slt/services';
import { useCallback, useRef } from 'react';

export const useCustomerManagement = () => {
  const tableRef = useRef<BizTableRef<BossCustomerManagePageVO>>(null);
  const { openTab } = useOpenTab();

  const { mutate: mutateBatchEnable } = useMutation(customerManageEnable);
  const { mutate: mutateBatchDisable } = useMutation(customerManageEnable);

  const handleToDetail = useCallback(
    (record: BossCustomerManagePageVO) => {
      openTab(routerMap.customerManagementDetail.route, {
        search: {
          tenantId: record?.id ?? 0,
        },
      });
    },
    [openTab],
  );

  const reload = useCallback(() => {
    tableRef.current?.reload();
  }, []);

  return {
    tableRef,
    mutateBatchEnable,
    mutateBatchDisable,
    reload,
    handleToDetail,
  };
};
