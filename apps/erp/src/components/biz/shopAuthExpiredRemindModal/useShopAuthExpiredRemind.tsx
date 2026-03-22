import { useCallback, useState } from 'react';
import { Modal, msgSuccess } from '@slt/base-ui';
import { useMutation } from '@slt/net-query';
import {
  basicQueryAuthorizeUrl,
  basicQuerySubscriptionUrl,
  basicShopCancelNotify,
  basicShopOverdueQuery,
  type BasicShopOverdueQueryDTO,
} from '@slt/services';
import { useModalOpenPriority } from '@/hooks/useModalOpenPriority';
import { ModalOpenPriorityEnum } from '@/constants/common';

export const useShopAuthExpiredRemind = () => {
  const [visible, setVisible] = useState(false);
  const [dataSource, setDataSource] = useState<BasicShopOverdueQueryDTO[]>([]);

  const { mutate } = useMutation(basicShopOverdueQuery);
  const { mutate: querySubscriptionUrl } = useMutation(
    basicQuerySubscriptionUrl,
  );
  const { mutate: queryAuthorizeUrl } = useMutation(basicQueryAuthorizeUrl);
  const { mutate: cancelNotify } = useMutation(basicShopCancelNotify);

  const getDataSource = useCallback(async () => {
    const res = await mutate();
    if (res.success && res.data) {
      /**是否存在授权到期时间-当前时间小于等于7天，且要提醒的店铺 */
      const result = res.data?.some((item) => {
        const { remainDays, overdueRemind } = item;
        return remainDays <= 7 && overdueRemind;
      });
      if (result) {
        setVisible(true);
        setDataSource(res.data || []);
        return result;
      }
    }
  }, [mutate]);

  const onCancel = useCallback(() => {
    setVisible(false);
  }, []);

  const { onCloseModal } = useModalOpenPriority({
    priority: ModalOpenPriorityEnum.ShopAuthExpiredRemindModal,
    showModal: getDataSource,
    onCancel,
  });

  /**订购服务 */
  const handleOrderService = useCallback(
    async (id: string) => {
      if (id) {
        const { data } = await querySubscriptionUrl(id);
        if (data) {
          window.open(data);
        }
      }
    },
    [querySubscriptionUrl],
  );

  /**重新授权 */
  const handleReAuth = useCallback(
    async (id: string) => {
      if (id) {
        const { data } = await queryAuthorizeUrl(id);
        if (data) {
          window.open(data);
        }
      }
    },
    [queryAuthorizeUrl],
  );

  /**不再提醒 */
  const handleCancelRemind = useCallback(
    (id: string) => {
      if (id) {
        Modal.confirm({
          title: '提示',
          content: '确认不再提醒吗？',
          onOk: async () => {
            const res = await cancelNotify(id);
            if (res.success && res.data) {
              msgSuccess('操作成功');
              getDataSource();
            }
          },
        });
      }
    },
    [cancelNotify, getDataSource],
  );

  return {
    visible,
    dataSource,
    onCloseModal,
    handleOrderService,
    handleReAuth,
    handleCancelRemind,
  };
};
