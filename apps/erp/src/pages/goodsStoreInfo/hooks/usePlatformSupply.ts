import { net } from '@slt/net';
import { useQuery } from '@slt/net-query';
import {
  bossCustomerAuthenticationAuditQuery,
  bossCustomerAuthenticationInfoQuery,
} from '@slt/services';
import { useRequest } from 'ahooks';

/**
 * 获取平台供货信息
 * status 认证状态
 * 0:未认证
 * 1:待审核
 * 2:审核不通过
 * 3:已认证
 * reason 审核不通过原因
 */
export const usePlatformSupply = () => {
  const { runAsync: reloadInfoData } = useRequest(
    () => net.fetch(bossCustomerAuthenticationInfoQuery(true)),
    {
      manual: true,
    },
  );

  const { runAsync: reloadApplyData } = useRequest(
    (id: string) =>
      net.fetch(bossCustomerAuthenticationAuditQuery({ id }, true)),
    {
      manual: true,
    },
  );

  return {
    getPlatformSupply: async () => {
      const infoData = await reloadInfoData();
      const applyData = await reloadApplyData(
        infoData?.data?.platformSupplierId ?? '',
      );

      return {
        status: infoData?.data?.platformSupplierStatus,
        reason: applyData?.data?.rejectReason,
      };
    },
  };
};
