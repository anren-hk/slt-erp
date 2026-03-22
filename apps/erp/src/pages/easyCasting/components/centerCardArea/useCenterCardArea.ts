import { useCallback, useMemo, useRef } from 'react';
import { ShulianLoanState } from '../../data';
import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import type { ApplyRecordsModalRef } from '../applyRecordsModal/ApplyRecordsModal.types';
import type { CenterCardAreaProps } from './CenterCardArea.types';
import type { LoanPopUpModalRef } from '../loanPopUpModal/LoanPopUpModal.types';

export const useCenterCardArea = (props: CenterCardAreaProps) => {
  const { creditInfo, onShowCoverPageModal } = props;

  const applyModalRef = useRef<ApplyRecordsModalRef>(null);
  const loanPopUpModalRef = useRef<LoanPopUpModalRef>(null);

  const { openTab } = useOpenTab();

  /** 已逾期 */
  const isOverdue = useMemo(
    () => String(creditInfo?.hasOverdue) === 'true',
    [creditInfo?.hasOverdue],
  );

  /** 已冻结 */
  const isFrozen = useMemo(
    () => creditInfo?.creditStatus === ShulianLoanState.冻结,
    [creditInfo?.creditStatus],
  );

  /** 申请额度 */
  const handleApplyCredit = useCallback(() => {
    if (creditInfo?.creditStatus === ShulianLoanState.未申请) {
      // 跳转申请授信额度
      openTab(routerMap.applyCreditQuota.route, {
        tabSearch: {
          isFirstApply: true,
        },
      });
    } else {
      applyModalRef.current?.showModal();
    }
  }, [creditInfo?.creditStatus, openTab]);

  /** 点击去借钱 */
  const handleShowLoanPopUpModal = useCallback(() => {
    loanPopUpModalRef.current?.showModal();
  }, []);

  return {
    creditInfo,
    isOverdue,
    isFrozen,
    applyModalRef,
    loanPopUpModalRef,
    handleApplyCredit,
    handleShowLoanPopUpModal,
    onShowCoverPageModal,
  };
};
