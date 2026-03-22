import { useMutation } from '@slt/net-query';
import {
  fundPayCashierGetByCode,
  fundPayCashierPay,
  userLikeName,
  type PayCashierGetByCodeDTO,
} from '@slt/services';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { CheckStandTradeInfoDTO } from './EasyCastingCheckStand.types';
import { useActions, useTabSearch } from '@/store/system';
import type { ValidatePasswordModalRef } from '../accountCenter/components/validatePasswordModal/ValidatePasswordModal.types';
import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import type { FinanceOperateResultModalRef } from '@/components/biz';

export const useEasyCastingCheckStand = () => {
  const { tabSearch } = useTabSearch<{ tradeOrderIds?: string[] }>();
  const { tradeOrderIds = [] } = tabSearch || {};

  const { closeActiveTab } = useActions();
  const { openTab } = useOpenTab();

  /** 验证支付密码弹窗ref */
  const validatePasswordModalRef = useRef<ValidatePasswordModalRef>(null);
  /** 操作结果提示弹窗ref */
  const resultModalRef = useRef<FinanceOperateResultModalRef>(null);

  const [tradeInfo, setTradeInfo] = useState<PayCashierGetByCodeDTO>();
  const [selectedPayWay, setSelectedPayWay] = useState('');

  const { mutate: getTradeInfoAsync } = useMutation(fundPayCashierGetByCode);
  const { mutate: checkStandPayAsync } = useMutation(fundPayCashierPay);

  /** 获取支付信息 */
  const handleGetTradeInfo = useCallback(async () => {
    if (!tradeOrderIds.length) {
      return;
    }

    const { success, data } = await getTradeInfoAsync({
      ids: tradeOrderIds,
      code: 'finance-repay-pc',
    });
    if (success && data) {
      setTradeInfo(data);
      const defaultPayWay = data?.payWayList?.find((r) => r.available);
      if (defaultPayWay?.code) {
        setSelectedPayWay(defaultPayWay.code);
      }
    }
  }, [getTradeInfoAsync, tradeOrderIds]);

  /** 点击取消关闭页面 */
  const handleClose = useCallback(() => {
    closeActiveTab();
  }, [closeActiveTab]);

  /** 点击立即付款 */
  const handleClickPay = useCallback(() => {
    validatePasswordModalRef.current?.showModal();
  }, []);

  /** 收银台付款 */
  const handleCheckStandPayment = useCallback(
    async (payPassword: string) => {
      const params = {
        payPassword,
        ids: tradeOrderIds,
        payWayCode: selectedPayWay,
        totalAmount: tradeInfo?.totalAmount || '',
      };
      const res = await checkStandPayAsync(params);
      if (res.success) {
        resultModalRef.current?.showModal();
      } else {
        resultModalRef.current?.showModal(false);
      }
    },
    [checkStandPayAsync, selectedPayWay, tradeInfo?.totalAmount, tradeOrderIds],
  );

  /** 忘记支付密码，跳转账户中心 */
  const handleForgetPassword = useCallback(() => {
    openTab(routerMap.accountCenter.route, {
      tabSearch: { operate: 'findPassword' },
    });
  }, [openTab]);

  useEffect(() => {
    void handleGetTradeInfo();
  }, [handleGetTradeInfo]);

  return {
    tradeInfo,
    selectedPayWay,
    validatePasswordModalRef,
    resultModalRef,
    setSelectedPayWay,
    handleGetTradeInfo,
    handleClose,
    handleClickPay,
    handleForgetPassword,
    handleCheckStandPayment,
  };
};
