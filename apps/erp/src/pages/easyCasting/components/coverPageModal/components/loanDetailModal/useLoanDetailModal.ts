import { useCallback, useRef, useState } from 'react';
import type { LoanDetailModalProps } from './LoanDetailModal.types';
import { windowOpen } from '@slt/utils';
import { msgWarn, type ModalRef } from '@slt/base-ui';
import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import { useMutation } from '@slt/net-query';
import {
  fundFinanceEasyInvestApplyRecordDetail,
  fundFinanceEasyInvestAssignPlanRepay,
  type FinanceEasyInvestApplyRecordDetailDTO,
  type FinanceEasyInvestAssignPlanRepayParams,
} from '@slt/services';
import type { PaymentConfirmTipsModalRef } from '../paymentConfirmTipsModal/PaymentConfirmTipsModal.types';

export const useLoanDetailModal = (props: LoanDetailModalProps) => {
  const {
    detailId,
    repaymentBillId = '',
    isLoanOrder = false,
    onReload,
  } = props;

  const { openTab } = useOpenTab();
  const modalRef = useRef<ModalRef>(null);
  const tipsModalRef = useRef<PaymentConfirmTipsModalRef>(null);

  const [detailInfo, setDetailInfo] =
    useState<FinanceEasyInvestApplyRecordDetailDTO>();

  const { mutate: queryDetailAsync } = useMutation(
    fundFinanceEasyInvestApplyRecordDetail,
  );

  const { mutate: applyRepayAsync } = useMutation(
    fundFinanceEasyInvestAssignPlanRepay,
  );

  /** 点击按钮查看详情 */
  const handleShowModal = useCallback(async () => {
    modalRef.current?.onOpen();
    const res = await queryDetailAsync({ id: detailId });
    const { success, data } = res;
    if (success && data) {
      setDetailInfo(data);
    }
  }, [detailId, queryDetailAsync]);

  const handleCancel = useCallback(() => {
    modalRef.current?.onClose();
  }, []);

  /** 点击立即还款 */
  const handleImmediatelyRepayment = useCallback(async () => {
    const params: FinanceEasyInvestAssignPlanRepayParams = {
      totalRemainAmount: Number(detailInfo?.dailyRepayAmount) || 0,
    };
    if (isLoanOrder) {
      // 借款订单点击立即还款
      params.financeLoanApplyRecordId = detailId;
    } else {
      params.ids = [repaymentBillId];
    }

    const res = await applyRepayAsync(params);
    const { success, data } = res;
    if (success && data) {
      const { ids = [] } = data;
      if (!ids.length) {
        msgWarn('暂无交易id，请稍后重试');
        return;
      }

      handleCancel();
      tipsModalRef.current?.showModal();
      openTab?.(routerMap.easyCastingCheckStand.route, {
        tabSearch: { tradeOrderIds: ids },
      });
    }
  }, [
    detailInfo?.dailyRepayAmount,
    isLoanOrder,
    applyRepayAsync,
    detailId,
    repaymentBillId,
    handleCancel,
    openTab,
  ]);

  /** 下载借款协议 */
  const handleDownloadContract = useCallback(() => {
    if (detailInfo?.contractUrl) {
      windowOpen({ route: detailInfo.contractUrl });
    }
  }, [detailInfo?.contractUrl]);

  return {
    ...props,
    detailInfo,
    modalRef,
    tipsModalRef,
    handleShowModal,
    handleCancel,
    handleImmediatelyRepayment,
    handleDownloadContract,
    onReload,
  };
};
