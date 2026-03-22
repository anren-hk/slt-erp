import { InfoCircleFilled, Modal, msgSuccess } from '@slt/base-ui';
import { useMutation } from '@slt/net-query';
import { fundBankCardUnbind } from '@slt/services';
import React, { useCallback } from 'react';
import type { BankCardListProps } from './BankCardList.types';
import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';

export const useBankCardList = (props: BankCardListProps) => {
  const {
    list,
    enterpriseName = '',
    onUnbind,
    onVerificationBeforeOperate,
  } = props;

  const { openTab } = useOpenTab();
  const { mutate: unBindBankCard } = useMutation(fundBankCardUnbind);

  const handleAddBankCard = useCallback(() => {
    if (onVerificationBeforeOperate?.()) {
      openTab(routerMap.bankCardBind.route, {
        tabSearch: { enterpriseName },
        search: { enterpriseName },
      });
    }
  }, [enterpriseName, onVerificationBeforeOperate, openTab]);

  const handleUnbind = useCallback(
    (id?: string) => {
      if (!id) {
        return;
      }

      Modal.confirm({
        title: '确定解绑当前银行卡',
        okText: '确定解绑',
        icon: <InfoCircleFilled />,
        onOk: () => {
          return new Promise((resolve, reject) => {
            void unBindBankCard({ id }).then((res) => {
              if (res.success) {
                msgSuccess('银行卡解绑成功');
                resolve(true);
                onUnbind?.();
              } else {
                reject(new Error());
              }
            });
          });
        },
      });
    },
    [onUnbind, unBindBankCard],
  );

  return {
    list,
    handleUnbind,
    handleAddBankCard,
  };
};
