import React, { useCallback, useEffect, useState } from 'react';
import { useTabSearchParams } from '@/store/system';
import type { CustomerManageDetailDTO } from '@slt/services';
import { customerManageGet } from '@slt/services';

export const useCustomerManagementDetail = () => {
  const searchParams = useTabSearchParams();
  const tenantId = searchParams.get('tenantId') ?? '';

  const [detailInfo, setDetailInfo] = useState<CustomerManageDetailDTO>();
  const [loading, setLoading] = useState(false);

  const handleGetDetailInfo = useCallback(async () => {
    setLoading(true);
    const res = await customerManageGet({ id: tenantId }).finally(() => {
      setLoading(false);
    });
    const { success, data } = res;
    if (success && data) {
      setDetailInfo(data);
    }
  }, [tenantId]);

  useEffect(() => {
    if (tenantId) {
      handleGetDetailInfo();
    }
  }, [tenantId, handleGetDetailInfo]);

  return {
    detailInfo,
    loading,
    tenantId,
    handleGetDetailInfo,
  };
};
