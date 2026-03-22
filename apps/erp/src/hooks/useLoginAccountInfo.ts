import { useCallback, useEffect, useRef, useState } from 'react';
import { userInfo, userLoginStatus } from '@slt/services';
import { useActions, useUserInfo } from '@/store/system';
import { net } from '@slt/net';
import { msgError } from '@slt/base-ui';
import { useQuery } from '@slt/net-query';
import { onLoginErrorCodeTips, onRedirectToLogin } from '@slt/utils';
import { erpWithoutLoginRouteList } from '@/router/withoutLogin';
import { isEmpty } from 'lodash-es';
import { useManualRecalculateCostTask } from './bizHooks/useManualRecalculateCostTask';

const POLLING_TIME = 60000;

/** 获取登录账号信息 */
export const useLoginAccountInfo = () => {
  const { setUserInfo, restorePollingTask, startPolling } = useActions();
  const { data, isLoading } = useQuery(userInfo());
  const accountInfo = useUserInfo();
  const { tenantId = 0, userId = 0, showName = '' } = accountInfo || {};

  const isPollingRef = useRef(false);

  const [freeLoginApplyList, setFreeLoginApplyList] = useState<
    { applyId: string; bossUserId: string; bossUserName: string }[]
  >([]);
  const [modalQueue, setModalQueue] = useState<
    { applyId: string; bossUserId: string; bossUserName: string }[]
  >([]);
  const [currentId, setCurrentId] = useState<string | null>(null);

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

          onRedirectToLogin(erpWithoutLoginRouteList);
          return;
        }

        if (success) {
          if (data) {
            if (!isEmpty(data?.freeLoginApplyList)) {
              setFreeLoginApplyList(data.freeLoginApplyList);
            }

            onPolling();
          } else {
            // 未登录，重定向到登录页
            onRedirectToLogin(erpWithoutLoginRouteList);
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
      restorePollingTask?.();
      onPolling();
      if (!isEmpty(data?.freeLoginApplyList)) {
        setFreeLoginApplyList(data?.freeLoginApplyList);
      }
    }
  }, [data, setUserInfo, onPolling]);

  useEffect(() => {
    if (!accountInfo) {
      // 无登录信息时停止轮询
      isPollingRef.current = false;
    }
  }, [accountInfo]);

  useEffect(() => {
    if (freeLoginApplyList.length > 0) {
      setModalQueue((prev) => {
        const newSet = new Set([
          ...prev.map((item) => item.applyId),
          ...freeLoginApplyList.map((item) => item.applyId),
        ]);
        return Array.from(newSet).map(
          (applyId) =>
            freeLoginApplyList.find((item) => item.applyId === applyId) || {},
        );
      });
    }
  }, [freeLoginApplyList]);

  useEffect(() => {
    if (!currentId && modalQueue.length > 0) {
      const [firstItem, ...rest] = modalQueue;
      setCurrentId(firstItem.applyId);
      // setModalQueue(rest);
    }
  }, [modalQueue, currentId]);

  const handleCloseAuthModal = useCallback(() => {
    setCurrentId(null);
    setModalQueue((prev) => {
      const newQueue = prev.filter((item) => item.applyId !== currentId);

      return newQueue;
    });
  }, [currentId]);

  const { handleInit } = useManualRecalculateCostTask({
    userId,
    tenantId,
    showName,
    isProjectInit: true,
  });

  useEffect(() => {
    if (tenantId) {
      handleInit();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tenantId]);

  return {
    isLoading,
    handleCloseAuthModal,
    currentId,
    modalQueue,
  };
};
