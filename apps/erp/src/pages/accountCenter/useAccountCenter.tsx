import { useMutation } from '@slt/net-query';
import {
  fundPayMemberCenterChannelAgreement,
  fundPayMemberCenterInfo,
  fundPayWithdrawApplyInfo,
  userLikeName,
  type PayMemberCenterInfoDTO,
} from '@slt/services';
import { PayPasswordStatus, VerificationStatus } from './data';
import {
  CloseCircleFilled,
  ExclamationCircleFilled,
  Modal,
} from '@slt/base-ui';
import type { AccountBalanceInfoDTO, FinanceModalCommonRef } from './types';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import type { SubscribeWeEasyManagementModalRef } from './components/subscribeWeEasyManagementModal/SubscribeWeEasyManagementModal.types';
import type { FindPasswordModalRef } from './components/findPasswordModal/FindPasswordModal.types';
import { useTabSearch } from '@/store/system';
import { useTabRefresh } from '@/hooks/useTabRefresh';

export const useAccountCenter = () => {
  const { openTab } = useOpenTab();
  const { tabSearch } = useTabSearch<{ operate?: string }>();
  const { operate } = tabSearch || {};

  const [memberDetail, setMemberDetail] = useState<PayMemberCenterInfoDTO>();
  const [balanceInfo, setBalanceInfo] = useState<AccountBalanceInfoDTO>();

  const { unSetPassword, unSetRealName, verifiedRealName } = useMemo(() => {
    const { payPasswordStatus, verificationStatus } = memberDetail || {};
    return {
      /** 账户未设置支付密码 */
      unSetPassword: payPasswordStatus === PayPasswordStatus.未设置支付密码,
      /** 账户未实名认证 */
      unSetRealName: verificationStatus === VerificationStatus.未认证,
      /** 账户已实名 */
      verifiedRealName: verificationStatus === VerificationStatus.认证通过,
    };
  }, [memberDetail]);

  /** 设置支付密码弹窗 */
  const setPayPasswordModalRef = useRef<FinanceModalCommonRef>(null);
  /** 微易管弹窗 */
  const weEasyMgmtModalRef = useRef<SubscribeWeEasyManagementModalRef>(null);
  /** 找回支付密码弹窗 */
  const findPasswordModalRef = useRef<FindPasswordModalRef>(null);

  const { mutate: queryAccountDetail, isMutating: queryDetailLoading } =
    useMutation(fundPayMemberCenterInfo);
  const { mutate: channelAgreement } = useMutation(
    fundPayMemberCenterChannelAgreement,
  );
  const { mutate: queryWithdrawInfo } = useMutation(fundPayWithdrawApplyInfo);

  /** 跳转交易管理 */
  const handleJumpToTransactionMgmt = useCallback(() => {
    openTab(routerMap.transactionMgmt.route);
  }, [openTab]);

  /** 跳转收支明细 */
  const handleJumpToIncomeExpenditure = useCallback(() => {
    openTab(routerMap.incomeExpenditure.route);
  }, [openTab]);

  /** 跳转实名认证 */
  const handleJumpToRealNameAuthentication = useCallback(() => {
    openTab(routerMap.realNameAuth.route);
  }, [openTab]);

  /** 打开微易管弹窗 */
  const handleShowWeEasyMgmtModal = useCallback(() => {
    weEasyMgmtModalRef.current?.showModal();
  }, []);

  /** 若没有设置实名和支付密码，则返回false并弹出对应弹窗，否则返回true
   * @params realName: 是否需要验证实名认证 默认为true
   * @params password: 是否需要验证设置支付密码 默认为true
   */
  const handleVerificationBeforeOperate = useCallback(
    (params?: { realName?: boolean; password?: boolean }) => {
      const needVerifyRealName = params?.realName ?? true;
      const needVerifyPassword = params?.password ?? true;
      if (needVerifyPassword && unSetPassword) {
        setPayPasswordModalRef.current?.onShow();
        return false;
      }
      if (needVerifyRealName) {
        switch (memberDetail?.verificationStatus) {
          case VerificationStatus.未认证: {
            Modal.confirm({
              title: '为了保障您的资金安全，请先进行实名认证',
              okText: '去实名认证',
              icon: (
                <ExclamationCircleFilled className="mr-xs text-[22px] !text-primary" />
              ),
              onOk: handleJumpToRealNameAuthentication,
            });
            return false;
          }
          case VerificationStatus.预校验失败:
          case VerificationStatus.开户失败: {
            Modal.confirm({
              title: '实名认证失败，请重新进行实名认证',
              okText: '去实名认证',
              icon: (
                <CloseCircleFilled className="mr-xs text-[22px] !text-error" />
              ),
              onOk: handleJumpToRealNameAuthentication,
            });
            return false;
          }
          case VerificationStatus.待预校验完成:
          case VerificationStatus.预校验成功: {
            Modal.confirm({
              title: '实名认证处理中',
              content: '您还未完成实名认证操作，请继续认证开户',
              okText: '继续处理',
              icon: (
                <ExclamationCircleFilled className="mr-xs text-[22px] !text-primary" />
              ),
              onOk: () => {
                handleShowWeEasyMgmtModal();
              },
            });
            return false;
          }
          case VerificationStatus.待确认授权支付协议: {
            Modal.info({
              title: '实名认证处理中',
              content: '您还未完成授权协议签署，请去微信端完成确认',
              okText: '我知道了',
            });
            return false;
          }
          case VerificationStatus.认证通过:
          default: {
            return true;
          }
        }
      }
      return true;
    },
    [
      handleJumpToRealNameAuthentication,
      handleShowWeEasyMgmtModal,
      memberDetail?.verificationStatus,
      unSetPassword,
    ],
  );

  /** 点击去实名 */
  const handleClickRealNameAuth = useCallback(() => {
    if (handleVerificationBeforeOperate?.({ realName: false })) {
      handleJumpToRealNameAuthentication?.();
    }
  }, [handleJumpToRealNameAuthentication, handleVerificationBeforeOperate]);

  /** 查询账户余额 */
  const handleQueryBalanceDetail = useCallback(async () => {
    const { success, data } = await queryAccountDetail();
    if (success && data) {
      setBalanceInfo({
        balance: data?.balance,
        frozenBalance: data?.frozenBalance,
        settleBalance: data?.settleBalance,
      });
    }
  }, [queryAccountDetail]);

  /** 账户中心提现 */
  const handleQueryWithdrawInfo = useCallback(async () => {
    const res = await queryWithdrawInfo();
    if (res.success && res.data) {
      return res.data;
    }
  }, [queryWithdrawInfo]);

  /** 查询账户信息 */
  const handleQueryAccountDetail = useCallback(async () => {
    const { success, data } = await queryAccountDetail();
    if (success && data) {
      setMemberDetail(data);
      setBalanceInfo({
        balance: data?.balance,
        frozenBalance: data?.frozenBalance,
        settleBalance: data?.settleBalance,
      });
      const { payPasswordStatus, needBankAgreement } = data;
      if (payPasswordStatus === PayPasswordStatus.未设置支付密码) {
        setPayPasswordModalRef.current?.onShow();
      }

      if (needBankAgreement) {
        Modal.confirm({
          title: '银企对账提示',
          content: '为保障贵单位资金安全，需要您确认余额是否相符',
          cancelText: '不相符',
          okText: '相符',
          onOk: () => {
            void channelAgreement();
          },
        });
      }
    }
  }, [channelAgreement, queryAccountDetail]);

  useEffect(() => {
    void handleQueryAccountDetail();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (operate === 'findPassword') {
      // 从易投流支付页面点击忘记密码跳转过来，默认打开找回密码弹窗
      findPasswordModalRef?.current?.onShow?.();
    }
  }, [operate]);

  useTabRefresh({
    refreshFunc: () => {
      void handleQueryAccountDetail();
    },
  });

  return {
    memberDetail,
    queryDetailLoading,
    balanceInfo,
    setPayPasswordModalRef,
    weEasyMgmtModalRef,
    findPasswordModalRef,
    unSetRealName,
    verifiedRealName,
    handleVerificationBeforeOperate,
    handleJumpToTransactionMgmt,
    handleJumpToIncomeExpenditure,
    handleQueryBalanceDetail,
    handleJumpToRealNameAuthentication,
    handleQueryAccountDetail,
    handleShowWeEasyMgmtModal,
    handleQueryWithdrawInfo,
    handleClickRealNameAuth,
  };
};
