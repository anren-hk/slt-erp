import { authIdsMap } from '@/constants/authIds';
import { OperationLogModal } from '@slt/biz-ui';
import { SystemLogType } from '@slt/utils';
import { routerMap } from '@/router/routerMap';
import { Button } from '@slt/base-ui';
import { useUserInfo } from '@/store/system';
import { useMemo } from 'react';
import { usePlatformBillContext } from './context/PlatformBillContext';

const PlatformBillLogModal = () => {
  const { platformType, platformSubType } = usePlatformBillContext();

  const userInfo = useUserInfo();

  const businessId = useMemo(() => {
    return `${userInfo?.tenantId ?? ''}${platformType}${platformSubType}`;
  }, [userInfo?.tenantId, platformType, platformSubType]);

  return (
    <OperationLogModal
      trigger={(onClick) => (
        <Button
          authId={authIdsMap.platformOriginalBill.operationLog}
          onClick={onClick}
        >
          日志
        </Button>
      )}
      operateModule={routerMap.platformOriginalBill.name}
      searchSource={SystemLogType.ERP}
      id={businessId}
      tableId={`logTable-${platformType}-${platformSubType}`}
    />
  );
};

export default PlatformBillLogModal;
