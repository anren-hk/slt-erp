import { useCallback, useMemo, useRef, useState } from 'react';
import {
  defaultMinAmount,
  type FinanceInterestMap,
  type FinanceRateDTO,
  type LoanPopUpFormValues,
  type LoanPopUpModalProps,
} from './LoanPopUpModal.types';
import { ActionCode } from '../../data';
import { Form, type ModalRef } from '@slt/base-ui';
import { useMutation } from '@slt/net-query';
import {
  fundFinanceEasyInvestFinanceRateQuery,
  fundFinanceEasyInvestInterestCalculate,
  fundFinanceEasyInvestLoan,
  type FinanceEasyInvestInterestCalcParams,
} from '@slt/services';
import type { ValidatePasswordModalRef } from '@/pages/accountCenter/components/validatePasswordModal/ValidatePasswordModal.types';
import type { FinanceOperateResultModalRef } from '@/components/biz';
import { routerMap } from '@/router/routerMap';
import { useOpenTab } from '@/hooks/useOpenTab';
import { retainNumberTwoDecimalV2 } from '@slt/base-utils';
import { useEasyCastingContext } from '../../contexts';

export const useLoanPopUpModal = (props: LoanPopUpModalProps) => {
  const { creditInfo, onShowFinanceInfoMask } = props;
  const { id = '' } = creditInfo || {};
  const { openTab } = useOpenTab();
  const { onQueryCreditInfo } = useEasyCastingContext();

  const [interest, setInterest] = useState<FinanceInterestMap>(); // 利息
  const [financeRateInfo, setFinanceRateInfo] = useState<FinanceRateDTO>();
  const [checked, setChecked] = useState(false);

  const [form] = Form.useForm<LoanPopUpFormValues>();
  const amount = Form.useWatch('amount', form);

  const loanPopUpModalRef = useRef<ModalRef>(null);
  /** 验证支付密码弹窗ref */
  const validatePasswordModalRef = useRef<ValidatePasswordModalRef>(null);
  /** 操作结果提示弹窗ref */
  const resultModalRef = useRef<FinanceOperateResultModalRef>(null);

  const loanableAmountValue = useMemo(() => {
    return Number(
      creditInfo?.loanableAmount?.toString().replace(/,/g, '') ?? '0',
    );
  }, [creditInfo?.loanableAmount]);

  const { mutate: calculateInterest } = useMutation(
    fundFinanceEasyInvestInterestCalculate,
  );
  const { mutate: getFinanceRateAsync } = useMutation(
    fundFinanceEasyInvestFinanceRateQuery,
  );
  const { mutate: applyLoanAsync, isMutating: confirmLoading } = useMutation(
    fundFinanceEasyInvestLoan,
  );

  const onSubmit = useCallback(() => {
    void form.validateFields().then(() => {
      validatePasswordModalRef.current?.showModal();
    });
  }, [form]);

  /** 支付密码校验成功 */
  const onValidatePasswordSuccess = useCallback(async () => {
    const response = await applyLoanAsync({ totalPrincipal: amount || 0 });
    if (response) {
      onQueryCreditInfo?.();
      resultModalRef.current?.showModal();
      loanPopUpModalRef.current?.onClose();
    }
  }, [amount, applyLoanAsync]);

  /** 计算利息 */
  const handleCalculateInterest = useCallback(
    async (params: FinanceEasyInvestInterestCalcParams) => {
      const { success, data } = await calculateInterest(params);
      if (success && data) {
        setInterest({
          total: data?.monthlyInterest,
          daily: data?.dailyInterest,
        });
      }
    },
    [calculateInterest],
  );

  /** 借款金额改变 */
  const handleAmountChange = useCallback(() => {
    const { amount } = form.getFieldsValue();
    const newAmount = Number(amount) || 0;
    if (newAmount >= defaultMinAmount && financeRateInfo?.interestDailyRate) {
      const params = {
        loanAmount: newAmount,
        dailyRate: financeRateInfo.interestDailyRate,
      };
      void handleCalculateInterest(params);
    }
  }, [financeRateInfo?.interestDailyRate, form, handleCalculateInterest]);

  /** 借款成功提示弹窗点击关闭-展示借款订单列表 */
  const onSuccessModalOk = useCallback(() => {
    onShowFinanceInfoMask(ActionCode['借款订单']);
  }, [onShowFinanceInfoMask]);

  /** 展示弹窗 */
  const handleShowLoanPopUpModal = useCallback(async () => {
    loanPopUpModalRef.current?.onOpen();
    resultModalRef.current?.onCancel();
    form.resetFields();
    form.setFieldsValue({ amount: Number(loanableAmountValue) });

    const { success, data } = await getFinanceRateAsync({
      financeCreditId: id,
      financeProductCode: 'EASYINVEST',
    });
    if (success && data) {
      const { interestRate } = data;
      // 前端用百分比展示年利率，需要把接口返回的值*100
      const interestRateValue = retainNumberTwoDecimalV2(
        (Number(interestRate) || 0) * 100,
      );
      setFinanceRateInfo({ ...data, interestRateValue });
      if (loanableAmountValue >= defaultMinAmount) {
        // 可借的金额超过100时，需要计算一次利息
        const params = {
          loanAmount: loanableAmountValue.toString(),
          dailyRate: data?.interestDailyRate,
        };
        void handleCalculateInterest(params);
      }
    }
  }, [
    id,
    form,
    loanableAmountValue,
    getFinanceRateAsync,
    handleCalculateInterest,
  ]);

  const handleCancelLoanPopUpModal = useCallback(() => {
    loanPopUpModalRef.current?.onClose();
    setInterest(undefined);
  }, []);

  /** 忘记支付密码 */
  const handleForgetPassword = useCallback(() => {
    openTab(routerMap.accountCenter.route, {
      tabSearch: { operate: 'findPassword' },
    });
  }, [openTab]);

  return {
    ...props,
    form,
    financeRateInfo,
    interest,
    maxAmount: creditInfo?.loanableAmount?.toString() ?? '0',
    maxAmountValue: loanableAmountValue,
    resultModalRef,
    loanPopUpModalRef,
    validatePasswordModalRef,
    confirmLoading,
    checked,
    setChecked,
    handleShowLoanPopUpModal,
    handleCancelLoanPopUpModal,
    onSubmit,
    onValidatePasswordSuccess,
    onSuccessModalOk,
    handleAmountChange,
    handleForgetPassword,
  };
};
