import { useMutation } from '@slt/net-query';
import {
  fundFinanceEasyInvestInfo,
  type FinanceEasyInvestInfoDTO,
} from '@slt/services';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { FinanceInfoRef } from './components/financeInfo/FinanceInfo.types';
import type { ActionCode } from './data';

export const useEasyCasting = () => {
  const [creditInfo, setCreditInfo] = useState<FinanceEasyInvestInfoDTO>();

  const financeInfoRef = useRef<FinanceInfoRef>(null);

  const { mutate: queryCreditInfo } = useMutation(fundFinanceEasyInvestInfo);

  const handleQueryCreditInfo = useCallback(async () => {
    const res = await queryCreditInfo();
    if (res.success && res.data) {
      setCreditInfo(res.data);
    }
  }, [queryCreditInfo]);

  const handleShowCoverPageModal = useCallback((code: ActionCode) => {
    financeInfoRef.current?.setListCode(code);
  }, []);

  useEffect(() => {
    void handleQueryCreditInfo();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return {
    creditInfo,
    financeInfoRef,
    handleQueryCreditInfo,
    handleShowCoverPageModal,
  };
};
