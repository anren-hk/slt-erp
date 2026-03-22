import { useOpenTab } from '@/hooks/useOpenTab';
import { Form, type ModalRef } from '@slt/base-ui';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type {
  WithdrawFormValues,
  WithdrawModalProps,
} from './WithdrawModal.types';
import {
  ArrivalTimeEnum,
  WithdrawCalledPageCode,
  WithdrawRuleEnum,
} from './data';
import { useMutation } from '@slt/net-query';
import {
  fundPayWithdrawApply,
  fundPayWithdrawFee,
  fundPayWithdrawRule,
  type FundPayWithdrawApplyInfoDTO,
  type FundPayWithdrawFeeDTO,
  type FundPayWithdrawRuleDTO,
} from '@slt/services';
import { routerMap } from '@/router/routerMap';
import type { ValidatePasswordModalRef } from '../validatePasswordModal/ValidatePasswordModal.types';
import type { FinanceOperateResultModalRef } from '@/components/biz';

export const useWithdrawModal = (props: WithdrawModalProps) => {
  const {
    children,
    enterpriseName = '',
    pageCode = WithdrawCalledPageCode.AccountCenter,
    freeCharge = false,
    onVerificationBeforeOperate,
    onReloadBalance,
    onUpdateWithdrawRule,
    onValidateForgetPassword,
    onQueryWithdrawInfo,
  } = props;
  const { openTab } = useOpenTab();

  /** -------------------------state------------------------- */
  const [withdrawChargeData, setWithdrawChargeData] =
    useState<FundPayWithdrawFeeDTO>(); // 提现金额信息
  const [withdrawRuleInfo, setWithdrawRuleInfo] =
    useState<FundPayWithdrawRuleDTO>(); // 提现规则信息
  const [withdrawInfo, setWithdrawInfo] =
    useState<FundPayWithdrawApplyInfoDTO>(); // 提现账户信息
  const [queryWithdrawInfoLoading, setQueryWithdrawInfoLoading] =
    useState(false);

  /** 提现弹窗ref */
  const withdrawModalRef = useRef<ModalRef>(null);
  /** 提现结果弹窗ref */
  const resultModalRef = useRef<FinanceOperateResultModalRef>(null);
  /** 验证支付密码弹窗ref */
  const validatePasswordModalRef = useRef<ValidatePasswordModalRef>(null);

  /** -------------------------------------------------- */
  const [form] = Form.useForm<WithdrawFormValues>();
  /** 到账时间 */
  const arrivalTime = Form.useWatch('arrivalTime', form);
  /** 提现金额 */
  const amount = Form.useWatch('amount', form);

  const amountNum = useMemo(() => {
    if (amount) {
      return parseFloat(amount).toFixed(2);
    } else {
      return undefined;
    }
  }, [amount]);

  /** 提现需要服务费
   * 1. 账户中心提现：当日到账需要服务费、次日到账免费
   * 2. 分销资金管理提现：当日到账免费
   */
  const needWithdrawCharge = useMemo(() => {
    return arrivalTime === ArrivalTimeEnum.Today && !freeCharge;
  }, [arrivalTime, freeCharge]);

  /** -------------------------------------------------- */
  const { mutate: queryWithdrawRule } = useMutation(fundPayWithdrawRule);

  const { mutate: getWithdrawCharge } = useMutation(fundPayWithdrawFee, {
    mutationOptions: {
      onSuccess: (res, params) => {
        const { data } = res;
        setWithdrawChargeData(data);
        if (params?.wholeWithdraw) {
          // 全部提现
          const realAmount = data?.amount?.toString().replace(/,/g, '');
          form.setFieldValue('amount', realAmount);
        }
      },
    },
  });

  const {
    data: withdrawApplyRes,
    mutate: applyWithdraw,
    isMutating: applyWithdrawLoading,
  } = useMutation(fundPayWithdrawApply);
  const { data: withdrawSuccessData } = withdrawApplyRes || {};

  /** -------------------------------------------------- */
  useEffect(() => {
    if (!needWithdrawCharge) {
      // 提现无需服务费
      setWithdrawChargeData(undefined);
    }
  }, [needWithdrawCharge]);

  /** -----------------------methods--------------------------- */

  const handleFormatAmount = useCallback((value?: string) => {
    if (value) {
      return parseFloat(value).toFixed(2);
    } else {
      return undefined;
    }
  }, []);

  /** 根据提现规则回显[到账时间] */
  const handleEchoWithdrawRule = useCallback(async () => {
    const { success, data } = await queryWithdrawRule();
    if (success && data) {
      const newRule = onUpdateWithdrawRule ? onUpdateWithdrawRule(data) : data;
      setWithdrawRuleInfo(newRule);
      const { withdrawRule: rule = [] } = newRule;
      // 未设置提现规则或规则中包含[T+1提现]时，到账时间默认勾选[下个工作日24点前到账]
      const initArrivalTime =
        rule.length && !rule?.includes(WithdrawRuleEnum['T+1提现'])
          ? ArrivalTimeEnum.Today
          : ArrivalTimeEnum.NextDay;
      form.setFieldsValue({ arrivalTime: initArrivalTime });
    }
  }, [form, onUpdateWithdrawRule, queryWithdrawRule]);

  /** 获取提现账户信息 */
  const handleQueryWithdrawAccountInfo = useCallback(async () => {
    setQueryWithdrawInfoLoading(true);
    const data = await onQueryWithdrawInfo().finally(() =>
      setQueryWithdrawInfoLoading(false),
    );
    if (data) {
      const { memberBankCardList = [] } = data;
      const defaultBank = memberBankCardList.find((r) => r?.defaultCard);
      if (defaultBank) {
        form.setFieldsValue({ memberBankCardId: defaultBank?.id + '' });
      }

      setWithdrawInfo(data);
    }
  }, [form, onQueryWithdrawInfo]);

  /** 展示提现弹窗 */
  const handleShowWithdrawModal = useCallback(() => {
    if (onVerificationBeforeOperate?.()) {
      form.resetFields();
      void handleQueryWithdrawAccountInfo();
      void handleEchoWithdrawRule();
      setWithdrawChargeData(undefined);
      withdrawModalRef.current?.onOpen();
    }
  }, [
    form,
    onVerificationBeforeOperate,
    handleQueryWithdrawAccountInfo,
    handleEchoWithdrawRule,
  ]);

  /** 点击全部提现 */
  const onClickWithdrawAll = useCallback(() => {
    if (needWithdrawCharge) {
      // 提现需要服务费
      void getWithdrawCharge({ wholeWithdraw: true });
    } else {
      const realAvailableBalanceValue = withdrawInfo?.availableBalance
        ?.toString()
        .replace(/,/g, '');
      form.setFieldValue('amount', realAvailableBalanceValue);
      void form.validateFields(['amount']);
    }
  }, [
    form,
    getWithdrawCharge,
    needWithdrawCharge,
    withdrawInfo?.availableBalance,
  ]);

  /** 支付密码验证成功，申请提现 */
  const onPasswordValidateSuccess = useCallback(async () => {
    const formValues = form.getFieldsValue();
    const { memberBankCardId = '', arrivalTime } = formValues;
    const params = {
      memberBankCardId,
      amount: amountNum,
      charge: needWithdrawCharge ? withdrawChargeData?.charge : undefined,
      withdrawType: Number(arrivalTime === ArrivalTimeEnum.NextDay),
    };
    const res = await applyWithdraw(params);
    if (res.success) {
      // 提现成功
      onReloadBalance?.();
      withdrawModalRef.current?.onClose();
      resultModalRef.current?.showModal();
    }
  }, [
    amountNum,
    applyWithdraw,
    form,
    onReloadBalance,
    needWithdrawCharge,
    withdrawChargeData?.charge,
  ]);

  /** 提交提现表单 */
  const handleWithdrawFormFinish = useCallback(() => {
    if (!withdrawChargeData?.overLimit) {
      // 提现金额未超过最大限制，展示支付密码弹窗
      validatePasswordModalRef.current?.showModal();
    }
  }, [withdrawChargeData?.overLimit]);

  const totalAmount = useMemo(() => {
    if (needWithdrawCharge) {
      return withdrawChargeData?.totalAmount?.toString();
    } else if (amountNum) {
      return amountNum.replace(/\d(?=(\d{3})+\.)/g, '$&,');
    } else {
      return undefined;
    }
  }, [amountNum, needWithdrawCharge, withdrawChargeData?.totalAmount]);

  /** 添加银行账户 */
  const handleAddBankAccount = useCallback(() => {
    withdrawModalRef.current?.onClose();
    openTab(routerMap.bankCardBind.route, {
      search: {
        enterpriseName,
        calledPageCode: pageCode,
      },
    });
  }, [enterpriseName, openTab, pageCode]);

  /** 提现表单值改变 */
  const handleValuesChange = useCallback(
    (changed: WithdrawFormValues) => {
      if ('amount' in changed) {
        // 提现金额改变
        const formatAmount = handleFormatAmount(changed?.amount);
        if (needWithdrawCharge && formatAmount && formatAmount !== '0') {
          void getWithdrawCharge({
            amount: formatAmount,
            wholeWithdraw: false,
          });
        }
      } else if ('arrivalTime' in changed) {
        // 到账时间改变
        const { amount } = form.getFieldsValue();
        const formatAmount = handleFormatAmount(amount);
        if (
          changed?.arrivalTime === ArrivalTimeEnum.Today &&
          formatAmount &&
          formatAmount !== '0'
        ) {
          void getWithdrawCharge({
            amount: formatAmount,
            wholeWithdraw: false,
          });
        }
      }
    },
    [form, needWithdrawCharge, getWithdrawCharge, handleFormatAmount],
  );

  return {
    children,
    queryWithdrawInfoLoading,
    form,
    needWithdrawCharge,
    applyWithdrawLoading,
    withdrawSuccessData,
    totalAmount,
    withdrawRuleInfo,
    withdrawChargeData,
    withdrawInfo,
    withdrawModalRef,
    resultModalRef,
    validatePasswordModalRef,
    handleShowWithdrawModal,
    onClickWithdrawAll,
    handleWithdrawFormFinish,
    onPasswordValidateSuccess,
    handleAddBankAccount,
    handleValuesChange,
    onValidateForgetPassword,
  };
};
