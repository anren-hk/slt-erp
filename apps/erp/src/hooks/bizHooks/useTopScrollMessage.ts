import { useActions, useScrollMessageList } from '@/store/system';
import { useAuthProps } from '@slt/base-ui';
import { useMutation } from '@slt/net-query';
import { basicRollMessageQuery } from '@slt/services';
import { RollMessageType } from '@slt/utils';
import { useCallback } from 'react';

/** 超期应收款相关的消息类型 */
const OVERDUE_MSG_TYPES = [RollMessageType.超期应收, RollMessageType.超期冻结];

/** 获取顶部滚动提示消息 */
export const useTopScrollMessage = () => {
  const { setScrollMessageList } = useActions();
  const scrollMessageList = useScrollMessageList();

  const { mutate } = useMutation(basicRollMessageQuery);
  // 是否有超期应收款权限
  const { hasAuth } = useAuthProps({
    authId: '611',
  });

  const handleQueryScrollMessage = useCallback(async () => {
    const res = await mutate();
    if (res.success && res.data) {
      const list = res.data?.filter((item) => {
        const { showStatus, messageType: type } = item;
        if (OVERDUE_MSG_TYPES.includes(type)) {
          // 超期应收款相关的滚动消息要判断是否有页面权限再展示
          return Number(showStatus) && hasAuth;
        }

        return Number(showStatus);
      });

      setScrollMessageList(list);
    }
  }, [hasAuth, mutate, setScrollMessageList]);

  const refreshScrollMessage = useCallback(
    (params?: { delay?: boolean; ms?: number }) => {
      if (params?.delay) {
        // 延迟执行，默认1秒(某些操作完成后会影响滚动消息的内容)
        setTimeout(() => {
          void handleQueryScrollMessage();
        }, params.ms || 1000);
      } else {
        void handleQueryScrollMessage();
      }
    },
    [handleQueryScrollMessage],
  );

  return {
    scrollMessageList,
    refreshScrollMessage,
  };
};
