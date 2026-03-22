import { backendWithoutLoginRouteList } from '@/router/withoutLogin';
import { useActions, useUserInfo } from '@/store/system';
import { msgError } from '@slt/base-ui';
import { net } from '@slt/net';
import { useQuery } from '@slt/net-query';
import { userInfo, userLoginStatus } from '@slt/services';
import { onLoginErrorCodeTips, onRedirectToLogin } from '@slt/utils';
import { useCallback, useEffect, useRef } from 'react';

const POLLING_TIME = 60000;

/** 获取登录账号信息 */
export const useLoginAccountInfo = () => {
  const { setUserInfo } = useActions();
  const { data, isLoading } = useQuery(userInfo());
  const accountInfo = useUserInfo();
  const isPollingRef = useRef(false);

  const onPolling = useCallback(() => {
    setTimeout(async () => {
      if (!isPollingRef.current) {
        return;
      }

      try {
        const res = await net.fetch(userLoginStatus());
        const { success, data, code } = res;
        const { unLogin, errorTips } = onLoginErrorCodeTips({ code });
        if (unLogin) {
          if (errorTips) {
            msgError(errorTips);
          }

          onRedirectToLogin(backendWithoutLoginRouteList);
          return;
        }

        if (success) {
          if (data) {
            onPolling();
          } else {
            // 未登录，重定向到登录页
            onRedirectToLogin(backendWithoutLoginRouteList);
          }
        }
      } catch (error) {
        console.log('userInfo error=========');
      }
    }, POLLING_TIME);
  }, []);

  useEffect(() => {
    if (data) {
      isPollingRef.current = true;
      setUserInfo(data);
      onPolling();
    }
  }, [data, setUserInfo, onPolling]);

  useEffect(() => {
    if (!accountInfo) {
      // 无登录信息时停止轮询
      isPollingRef.current = false;
    }
  }, [accountInfo]);

  return {
    isLoading,
  };
};
