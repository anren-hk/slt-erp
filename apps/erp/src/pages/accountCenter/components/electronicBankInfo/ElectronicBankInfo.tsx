import {
  Condition,
  CopyOutlined,
  Descriptions,
  Flex,
  msgSuccess,
  RightOutlined,
  Typography,
} from '@slt/base-ui';
import { useCallback, useMemo } from 'react';
import { copyToClipboard } from '@slt/base-utils';
import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import type { PayMemberCenterInfoDTO } from '@slt/services';

type Props = {
  memberDetail?: PayMemberCenterInfoDTO;
};

/** 账户中心-电子银行信息 */
export const ElectronicBankInfo = (props: Props) => {
  const { memberDetail } = props;
  const { openTab } = useOpenTab();

  const electronicBankInfos = useMemo(
    () => [
      {
        key: '1',
        label: '电子银行帐户',
        children: memberDetail?.realName,
      },
      {
        key: '2',
        label: '电子银行账号',
        children: memberDetail?.channelBankAccountNo,
      },
      {
        key: '3',
        label: '开户支行',
        children: memberDetail?.channelSubBankName,
      },
    ],
    [
      memberDetail?.channelBankAccountNo,
      memberDetail?.channelSubBankName,
      memberDetail?.realName,
    ],
  );

  const handleCopyElectronicBankInfo = useCallback(() => {
    void copyToClipboard(
      electronicBankInfos
        .filter((item) => item.children)
        .map((item) => `${item.label}:${item.children}`)
        .join('\n'),
    );
    msgSuccess('复制成功');
  }, [electronicBankInfos]);

  const handleToDistributeFundsMgmt = useCallback(() => {
    openTab(routerMap.distributeFundsMgmt.route);
  }, [openTab]);

  return (
    <Flex vertical gap={8}>
      <Flex align="center">
        <Typography.Title level={4}>
          电子银行信息
          <Typography.Link className="ml-xxs text-lg">
            <CopyOutlined onClick={handleCopyElectronicBankInfo} />
          </Typography.Link>
        </Typography.Title>

        <Condition visible={!!memberDetail?.showDistributionAmountManage}>
          <Typography.Link
            className="mb-xs ml-sm"
            onClick={handleToDistributeFundsMgmt}
          >
            分销资金管理
            <RightOutlined className="ml-[2px]" />
          </Typography.Link>
        </Condition>
      </Flex>
      <Descriptions items={electronicBankInfos} />
    </Flex>
  );
};
