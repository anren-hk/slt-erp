import { useMutation } from '@slt/net-query';
import {
  fundMemberDistributionQueryAccount,
  fundMemberDistributionQueryApplyWithdrawInfo,
  fundMemberDistributionSetRatio,
  type FundPayWithdrawRuleDTO,
  type MemberDistributionAccountDTO,
} from '@slt/services';
import { useCallback, useEffect, useRef, useState } from 'react';
import { isNil } from 'lodash-es';
import { msgSuccess, msgWarn } from '@slt/base-ui';
import { useOpenTab } from '@/hooks/useOpenTab';
import { jsPlumb, jsPlumbInstance } from 'jsplumb';
import { WithdrawRuleEnum } from '../accountCenter/components/withdrawModal/data';
import { routerMap } from '@/router/routerMap';

export const useDistributeFundsMgmt = () => {
  const [distributeFundsInfo, setDistributeFundsInfo] = useState<
    MemberDistributionAccountDTO[]
  >([]);
  const [loanValue, setLoanValue] = useState<number>();

  const instanceRef = useRef<any>(null);
  const { openTab } = useOpenTab();

  const { mutate: queryDistributeFundsInfo } = useMutation(
    fundMemberDistributionQueryAccount,
  );
  const { mutate: queryWithdrawInfo } = useMutation(
    fundMemberDistributionQueryApplyWithdrawInfo,
  );
  const { mutate: setLoanRatioAsync, isMutating: setRatioLoading } =
    useMutation(fundMemberDistributionSetRatio);

  /** 设置贷款划拨比例 */
  const handleSetRatio = useCallback(async () => {
    if (isNil(loanValue)) {
      msgWarn('请输入贷款划拨值');
      return;
    }

    const res = await setLoanRatioAsync({ distributionRatio: loanValue });
    if (res.success) {
      msgSuccess('设置成功');
    }
  }, [loanValue, setLoanRatioAsync]);

  /** 修改提现规则：仅展示当日到账，服务费0.00% */
  const handleUpdateWithdrawRule = useCallback(
    (info: FundPayWithdrawRuleDTO) => {
      return {
        ...info,
        chargeFee: '0.00%',
        withdrawRule: [WithdrawRuleEnum['T+0提现']],
        withdrawRuleName: ['T+0'],
      };
    },
    [],
  );

  /** 跳转账户中心 */
  const handleValidateForgetPassword = useCallback(() => {
    openTab(routerMap.accountCenter.route, {
      tabSearch: { operate: 'findPassword' },
    });
  }, [openTab]);

  /** 分销账户提现 */
  const handleQueryWithdrawInfo = useCallback(
    async (bindAcctName: string) => {
      const res = await queryWithdrawInfo({ bindAcctName });
      if (res.success && res.data) {
        return res.data;
      }
    },
    [queryWithdrawInfo],
  );

  const handleQueryDistributeFundsInfo = useCallback(async () => {
    const { success, data } = await queryDistributeFundsInfo();
    if (success && data) {
      const defaultLoanValue = data.find(
        (r) => !!r?.defaultAccount,
      )?.distributionRatio;
      setLoanValue(Number(defaultLoanValue) || 0);
      setDistributeFundsInfo(data);
    }
  }, [queryDistributeFundsInfo]);

  useEffect(() => {
    void handleQueryDistributeFundsInfo();
  }, [handleQueryDistributeFundsInfo]);

  useEffect(() => {
    const instance = jsPlumb.getInstance({
      Container: 'wrap_container',
      Connector: 'Flowchart', // Flowchart Straight
      Endpoint: ['Dot', { radius: 2 }],
      EndpointStyle: { fill: 'transparent' },
      Anchor: ['Left', 'Right'],
      PaintStyle: { stroke: '#E5E6EB', strokeWidth: 2 },
    });
    instanceRef.current = instance;

    const scrollNode = document.getElementById('scroll_container');
    scrollNode?.addEventListener('scroll', () => {
      instance.repaintEverything();
    });
    window.addEventListener('resize', () => {
      instance.repaintEverything();
    });

    return () => {
      scrollNode?.removeEventListener('scroll', () => {});
      window.removeEventListener('resize', () => {});
    };
  }, []);

  useEffect(() => {
    if (distributeFundsInfo) {
      distributeFundsInfo?.forEach((_, idx) => {
        instanceRef?.current?.connect({
          source: 'main_node',
          target: `node${idx + 1}`,
        });
      });
    }
  }, [distributeFundsInfo]);

  return {
    distributeFundsInfo,
    setRatioLoading,
    loanValue,
    setLoanValue,
    handleSetRatio,
    handleQueryDistributeFundsInfo,
    handleUpdateWithdrawRule,
    handleValidateForgetPassword,
    handleQueryWithdrawInfo,
  };
};
