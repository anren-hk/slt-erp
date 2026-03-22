import { useCallback, useState } from 'react';
import type {
  AccountRechargeProps,
  ICopyText,
  IProcessList,
} from './AccountRecharge.types';
import { PLACEHOLDER } from '@slt/utils';
import { msgSuccess } from '@slt/base-ui';
import {
  fundPayMemberCenterRecharge,
  type PayMemberCenterRechargeDTO,
} from '@slt/services';
import { useMutation } from '@slt/net-query';
import { copyToClipboard } from '@slt/base-utils';

export const useAccountRecharge = (props: AccountRechargeProps) => {
  const { onVerificationBeforeOperate } = props;

  const [rechargeInfo, setRechargeInfo] =
    useState<PayMemberCenterRechargeDTO>(); // 用户充值信息

  const processList: IProcessList[] = [
    {
      title: `使用您本人（${
        rechargeInfo?.realName || PLACEHOLDER
      }）账户的网银、手机银行均可`,
      copy: false,
      content: [],
    },
    {
      title: '转账到指定账户',
      copy: true,
      content: [
        {
          label: '收款户名：',
          value: rechargeInfo?.realName || PLACEHOLDER,
          copy: true,
        },
        {
          label: '收款账号：',
          value: (rechargeInfo?.channelBankAccountNo || PLACEHOLDER).replace(
            /(.{4})/g,
            '$1 ',
          ),
          copy: true,
        },
        {
          label: '开户支行：',
          value: rechargeInfo?.bankSubName || PLACEHOLDER,
          copy: true,
        },
      ],
    },
    {
      title: '完成，转账到账后会自动充值到您的账户余额',
      copy: false,
      content: [],
    },
  ];

  const { mutate: getMemberQueryRechargeInfo, isMutating: loading } =
    useMutation(fundPayMemberCenterRecharge);

  /**
   * 复制数据
   * @param valueList 被复制的数据
   */
  const copyText = useCallback((valueList: ICopyText) => {
    void copyToClipboard(valueList.map((item) => item).join('\r\n'));
    msgSuccess('复制成功');
  }, []);

  /** 获取用户充值信息 */
  const handleMemberQueryRechargeInfo = useCallback(async () => {
    const { success, data } = await getMemberQueryRechargeInfo();
    if (success && data) {
      setRechargeInfo(data);
    }
  }, [getMemberQueryRechargeInfo]);

  const handleBeforeModalShow = useCallback(() => {
    if (!onVerificationBeforeOperate || onVerificationBeforeOperate?.()) {
      void handleMemberQueryRechargeInfo();
      return true;
    }
    return false;
  }, [handleMemberQueryRechargeInfo, onVerificationBeforeOperate]);

  return {
    loading,
    processList,
    rechargeInfo,
    copyText,
    handleBeforeModalShow,
  };
};
