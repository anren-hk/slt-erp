import { useAuthCheckMap } from '@/hooks/useAuthCheckMap';
import { useUserInfo } from '@/store/system';
import { UserType } from '@slt/utils';
import { useMemo } from 'react';

export const useHasBasicDataBindAuth = () => {
  const { authCheckMap } = useAuthCheckMap();
  const userInfo = useUserInfo();

  const hasBasicDataBindAuth = useMemo(() => {
    if (userInfo?.tenantType === UserType.印刷厂) {
      return true;
    } else {
      return authCheckMap.staffInfo.bindDataPermission;
    }
  }, [authCheckMap.staffInfo.bindDataPermission, userInfo?.tenantType]);

  return { hasBasicDataBindAuth };
};
