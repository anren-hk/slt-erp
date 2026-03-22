import { Form } from '@slt/base-ui';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { BankCardBindFormValues } from './BankCardBind.types';
import { WithdrawCalledPageCode } from '../accountCenter/components/withdrawModal/data';
import { useMutation } from '@slt/net-query';
import {
  fundBankCardBind,
  fundBankCardSelectInputCity,
  fundBankCardSelectInputProvince,
  fundBankCardSelectInputSubBank,
  type FundBankSelectDTO,
} from '@slt/services';
import { useActions, useTabSearchParams } from '@/store/system';
import type { SubmitConfirmModalRef } from './components/submitConfirmModal/SubmitConfirmModal.types';
import type { FinanceOperateResultModalRef } from '@/components/biz';

export const useBankCardBind = () => {
  const [form] = Form.useForm<BankCardBindFormValues>();

  const searchParams = useTabSearchParams();
  const enterpriseName = searchParams.get('enterpriseName') ?? '';
  const calledPageCode = searchParams.get('calledPageCode') ?? '';

  const [bankProvinces, setBankProvinces] = useState<FundBankSelectDTO[]>([]);
  const [bankCities, setBankCities] = useState<FundBankSelectDTO[]>([]);
  const [subBankList, setSubBankList] = useState<FundBankSelectDTO[]>([]);

  /** 提交确认信息弹窗 */
  const confirmModalRef = useRef<SubmitConfirmModalRef>(null);
  /** 操作结果提示弹窗ref */
  const resultModalRef = useRef<FinanceOperateResultModalRef>(null);

  const { closeAndRefreshPrevTab } = useActions();

  const { mutate: bankCardBind, isMutating: bankCardBindLoading } =
    useMutation(fundBankCardBind);
  const { mutate: queryBankProvinces, isMutating: provinceLoading } =
    useMutation(fundBankCardSelectInputProvince);
  const { mutate: queryBankCities, isMutating: queryCitiesLoading } =
    useMutation(fundBankCardSelectInputCity);
  const { mutate: querySubBanks, isMutating: querySubBankLoading } =
    useMutation(fundBankCardSelectInputSubBank);

  /** 是否为账户中心跳转绑定银行卡 */
  const isAccountCenter = useMemo(
    () => calledPageCode === WithdrawCalledPageCode.AccountCenter + '',
    [calledPageCode],
  );

  const handleClose = useCallback(() => {
    closeAndRefreshPrevTab();
  }, [closeAndRefreshPrevTab]);

  const handleSubmit = useCallback(() => {
    void form.validateFields().then(() => {
      confirmModalRef.current?.showModal();
    });
  }, [form]);

  const handleConfirmSubmit = useCallback(async () => {
    const { mainBank, bankAccountNo, subBank } = form.getFieldsValue();
    const params = {
      bankName: mainBank?.label,
      bankAccountNo,
      subBankId: subBank?.value,
      subBankName: subBank?.key,
      ...(isAccountCenter ? {} : { bankAccountName: enterpriseName }),
    };

    const res = await bankCardBind(params);
    if (res.success) {
      resultModalRef?.current?.showModal();
    }
  }, [enterpriseName, form, isAccountCenter, bankCardBind]);

  const handleQueryBankProvinces = useCallback(
    async (bankId: string) => {
      const res = await queryBankProvinces(bankId);
      if (res.success && res.data) {
        setBankProvinces(res.data);
      }
    },
    [queryBankProvinces],
  );

  const handleQueryBankCities = useCallback(
    async (bankId: string, provinceName: string) => {
      const res = await queryBankCities({ bankId, provinceName });
      if (res.success && res.data) {
        setBankCities(res.data);
      }
    },
    [queryBankCities],
  );

  const handleQuerySubBanks = useCallback(
    async (bankId: string, provinceName: string, cityName: string) => {
      const res = await querySubBanks({ bankId, provinceName, cityName });
      if (res.success && res.data) {
        setSubBankList(res.data);
      }
    },
    [querySubBanks],
  );

  const handleValuesChange = useCallback(
    (changed: Partial<BankCardBindFormValues>) => {
      if ('mainBank' in changed) {
        // 选择开户银行
        form.resetFields(['province', 'city', 'subBank']);
        if (changed.mainBank?.value) {
          void handleQueryBankProvinces(changed.mainBank.value + '');
        }
      } else if ('province' in changed) {
        // 选择开户银行所在省份
        form.resetFields(['city', 'subBank']);
        const { mainBank, province } = form.getFieldsValue();
        if (province?.value && mainBank?.value) {
          void handleQueryBankCities(mainBank.value + '', province.key);
        }
      } else if ('city' in changed) {
        // 选择开户银行所在城市
        form.resetFields(['subBank']);
        const { mainBank, province, city } = form.getFieldsValue();
        if (city?.value && province?.value && mainBank?.value) {
          void handleQuerySubBanks(mainBank.value + '', province.key, city.key);
        }
      }
    },
    [
      form,
      handleQueryBankCities,
      handleQueryBankProvinces,
      handleQuerySubBanks,
    ],
  );

  useEffect(() => {
    if (enterpriseName) {
      form.setFieldsValue({ enterpriseName });
    }
  }, [enterpriseName, form]);

  return {
    form,
    loading: bankCardBindLoading,
    confirmModalRef,
    resultModalRef,
    bankProvinces,
    provinceLoading,
    bankCities,
    queryCitiesLoading,
    subBankList,
    querySubBankLoading,
    handleValuesChange,
    handleClose,
    handleSubmit,
    handleConfirmSubmit,
  };
};
