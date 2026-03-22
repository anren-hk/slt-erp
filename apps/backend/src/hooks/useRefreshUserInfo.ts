import React, { useCallback } from 'react';
import { useActions } from '@/store/system';
import { net } from '@slt/net';
import { userInfo } from '@slt/services';

export const useRefreshUserInfo = () => {
  const { setUserInfo } = useActions();

  const refreshUserInfo = useCallback(
    async (clear?: boolean) => {
      const res = await net.fetch(userInfo());
      const { success, data } = res;
      if (success && data) {
        setUserInfo(data);
        if (clear) {
          // 更新登录信息后，清掉[记住我]保存的信息
          localStorage.removeItem('backend_login_info');
        }
      }
    },
    [setUserInfo],
  );

  return {
    refreshUserInfo,
  };
};
