/**
 * 结算详情弹窗逻辑Hook
 */

import { useState, useCallback } from 'react';
import type { BillReceiptPaymentItem } from '../types';

export const useSettlementDetailModal = () => {
  const [visible, setVisible] = useState(false);
  const [billInfo, setBillInfo] = useState<{
    billNo: string;
    billType: string;
    settledAmount: number;
    id: string;
  }>({
    billNo: '',
    billType: '',
    settledAmount: 0,
    id: '',
  });

  const showModal = useCallback((record: BillReceiptPaymentItem) => {
    setBillInfo({
      billNo: record.billNo,
      billType: record.billType,
      id: record?.id,
      settledAmount: record.settledAmount,
    });
    setVisible(true);
  }, []);

  const hideModal = useCallback(() => {
    setVisible(false);
  }, []);

  return {
    visible,
    billInfo,
    showModal,
    hideModal,
  };
};
