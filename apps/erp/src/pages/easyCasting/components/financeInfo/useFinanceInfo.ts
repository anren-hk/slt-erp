import { useEffect, useMemo, useState } from 'react';
import type { FinanceInfoProps } from './FinanceInfo.types';
import { ActionCode } from '../../data';
import { useTabSearch } from '@/store/system';

export const useFinanceInfo = (props: FinanceInfoProps) => {
  const { creditInfo } = props;

  const { tabSearch = {} } = useTabSearch<{ showBillList?: boolean }>();
  const { showBillList } = tabSearch;

  const [listCode, setListCode] = useState<ActionCode | undefined>(undefined);

  /** 已逾期 */
  const isOverdue = useMemo(
    () => String(creditInfo?.hasOverdue) === 'true',
    [creditInfo?.hasOverdue],
  );

  useEffect(() => {
    if (showBillList) {
      // 从【易投流待还款提示弹窗】点击去还款跳转到易投流页面，默认打开还款账单modal
      setListCode(ActionCode['还款账单']);
    }
  }, [showBillList]);

  return {
    creditInfo,
    isOverdue,
    listCode,
    setListCode,
  };
};
