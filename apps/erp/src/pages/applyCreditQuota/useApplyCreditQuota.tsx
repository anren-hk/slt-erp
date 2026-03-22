import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ApplyCreditQuotaFormValues } from './ApplyCreditQuota.types';
import { useActions, useTabSearch } from '@/store/system';
import { useOpenTab } from '@/hooks/useOpenTab';
import { useMutation } from '@slt/net-query';
import {
  fundFinanceEasyInvestApply,
  fundPayChannelMember,
  fundPayChannelShop,
  type PayChannelMemberDTO,
  type PayChannelShopDTO,
} from '@slt/services';
import { routerMap } from '@/router/routerMap';
import { Form } from '@slt/base-ui';
import type { ValidatePasswordModalRef } from '../accountCenter/components/validatePasswordModal/ValidatePasswordModal.types';
import type { FinanceOperateResultModalRef } from '@/components/biz';
import { CreditTypeEnum } from './data';

export const useApplyCreditQuota = () => {
  const { tabSearch } = useTabSearch<{ isFirstApply?: boolean }>();
  const { isFirstApply } = tabSearch || {};

  const { closeActiveTab, closeAndRefreshPrevTab } = useActions();
  const { openTab } = useOpenTab();

  const [shopList, setShopList] = useState<PayChannelShopDTO[]>([]);
  const [enterpriseList, setEnterpriseList] = useState<PayChannelMemberDTO[]>(
    [],
  );

  const [selectedShop, setSelectedShop] = useState<PayChannelShopDTO>(); // 选择的店铺信息
  const [selectedEnterprise, setSelectedEnterprise] =
    useState<PayChannelMemberDTO>(); // 选择的企业信息

  const containerRef = useRef<HTMLDivElement>(null);
  /** 验证支付密码弹窗ref */
  const validatePasswordModalRef = useRef<ValidatePasswordModalRef>(null);
  /** 操作结果提示弹窗ref */
  const resultModalRef = useRef<FinanceOperateResultModalRef>(null);

  const [form] = Form.useForm<ApplyCreditQuotaFormValues>();
  const shopId = Form.useWatch('shopId', form);
  const enterpriseId = Form.useWatch('enterpriseId', form);
  const agree = Form.useWatch('agree', form);

  /** 提交按钮禁用 */
  const submitDisabled = useMemo(
    () => !shopId || !enterpriseId || !agree,
    [agree, enterpriseId, shopId],
  );

  const creditType = useMemo(
    () => (isFirstApply ? CreditTypeEnum.授信申请 : CreditTypeEnum.提升额度),
    [isFirstApply],
  );

  const { mutate: getCreditShopData, isMutating: getCreditShopDataLoading } =
    useMutation(fundPayChannelShop);

  const { mutate: getEnterpriseData, isMutating: getEnterpriseDataLoading } =
    useMutation(fundPayChannelMember);

  const { mutate: applyCredit, isMutating: submitLoading } = useMutation(
    fundFinanceEasyInvestApply,
  );

  const handleClickClose = useCallback(() => {
    closeActiveTab();
  }, [closeActiveTab]);

  const handleValidatePasswordSuccess = useCallback(async () => {
    if (!selectedShop || !selectedEnterprise) {
      return;
    }

    const { payChannelMemberId, payRealName } = selectedEnterprise;
    const { shopId, shopName, platformType } = selectedShop || {};

    const params = {
      payChannelMemberId,
      payRealName,
      shopId,
      shopName,
      creditType,
      shopType: platformType,
    };
    const res = await applyCredit(params);
    if (res.success) {
      resultModalRef.current?.showModal();
    }
  }, [applyCredit, creditType, selectedEnterprise, selectedShop]);

  const handleCancelSuccessModal = useCallback(() => {
    closeAndRefreshPrevTab();
  }, [closeAndRefreshPrevTab]);

  /** 跳转店铺管理 */
  const handleToShopManagement = useCallback(() => {
    openTab(routerMap.shopManagement.route);
  }, [openTab]);

  /** 跳转账户中心 */
  const handleToAccountCenter = useCallback(() => {
    openTab(routerMap.accountCenter.route);
  }, [openTab]);

  /** 切换店铺\企业 */
  const handleValuesChange = useCallback(
    (changed: Partial<ApplyCreditQuotaFormValues>) => {
      if ('enterpriseId' in changed) {
        // 选择企业
        const item = enterpriseList.find(
          (r) => r.payChannelMemberId === changed.enterpriseId,
        );
        setSelectedEnterprise(item);
      } else if ('shopId' in changed) {
        // 选择店铺
        const selectedShop = shopList.find((r) => r.shopId === changed.shopId);
        setSelectedShop(selectedShop);
      }
    },
    [enterpriseList, shopList],
  );

  const handleFinish = useCallback((values: ApplyCreditQuotaFormValues) => {
    if (values.shopId && values.enterpriseId) {
      validatePasswordModalRef.current?.showModal();
    }
  }, []);

  /** 获取店铺数据 */
  const handleQueryCreditShops = useCallback(async () => {
    const { success, data } = await getCreditShopData();
    if (success && data) {
      setShopList(data);
    }
  }, [getCreditShopData]);

  /** 获取企业数据 */
  const handleQueryEnterprise = useCallback(async () => {
    const res = await getEnterpriseData();
    if (res.success && res.data) {
      setEnterpriseList(res.data);
    }
  }, [getEnterpriseData]);

  const handleForgetPassword = useCallback(() => {
    openTab(routerMap.accountCenter.route, {
      tabSearch: { operate: 'findPassword' },
    });
  }, [openTab]);

  useEffect(() => {
    void handleQueryCreditShops();
    void handleQueryEnterprise();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return {
    form,
    shopList,
    enterpriseList,
    selectedShop,
    selectedEnterprise,
    containerRef,
    getCreditShopDataLoading,
    getEnterpriseDataLoading,
    submitDisabled,
    validatePasswordModalRef,
    resultModalRef,
    isFirstApply,
    submitLoading,
    handleToShopManagement,
    handleToAccountCenter,
    handleClickClose,
    handleValuesChange,
    handleFinish,
    handleValidatePasswordSuccess,
    handleCancelSuccessModal,
    handleForgetPassword,
  };
};
