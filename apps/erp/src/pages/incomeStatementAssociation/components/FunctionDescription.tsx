import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import { Button, Flex, Modal, Typography } from '@slt/base-ui';
import { useCallback } from 'react';

export const FunctionDescription = () => {
  const { openTab } = useOpenTab();

  const handleToPlatformOriginBill = useCallback(() => {
    openTab(routerMap.platformOriginalBill.route);
  }, [openTab]);

  const handleToBillProcessingRule = useCallback(() => {
    openTab(routerMap.billsProcessingRules.route);
  }, [openTab]);

  return (
    <Modal
      size="m"
      type="view"
      title="功能说明"
      trigger={<Button>功能说明</Button>}
      footer={(onCancel) => {
        return (
          <Button type="primary" onClick={onCancel}>
            确认
          </Button>
        );
      }}
    >
      <Flex vertical gap={16} className="text-base leading-[1.6] text-[#333]">
        <Flex vertical>
          <Typography.Text className="text-base">一、功能说明</Typography.Text>
          <p style={{ textIndent: '2em' }}>
            该功能主要是用于通过账单项目关联利润表费用项目后，把平台账单流水里面归属于费用的金额，统计到利润表里面，便于财务查看当期的费用支出情况
          </p>
        </Flex>
        <Flex vertical>
          <Typography.Text className="text-base">
            二、统计到利润表的逻辑说明
          </Typography.Text>
          <p style={{ textIndent: '2em' }}>
            按日根据账单项目自动生成费用单，更新利润表项目
          </p>
          <p style={{ textIndent: '2em' }}>1）执行时间：每晚12点</p>
          <p style={{ textIndent: '2em' }}>
            2）生成维度：每日+店铺+账单项目，即每天晚上把【平台原始账单】模块，每个店铺下的所有账单项目根据账单项目和利润表费用项目的对应关系，生成一张费用单，根据费用单更新利润表对应费用项目的金额
          </p>
        </Flex>
        <Flex vertical>
          <Typography.Text type="danger" className="text-base">
            三、前置准备
          </Typography.Text>
          <p style={{ textIndent: '2em' }}>
            1、已下载对应时间段内的
            <Typography.Link
              className="text-base"
              onClick={handleToPlatformOriginBill}
            >
              【平台原始账单】
            </Typography.Link>
          </p>
          <p style={{ textIndent: '2em' }}>
            2、确保
            <Typography.Link
              className="text-base"
              onClick={handleToPlatformOriginBill}
            >
              【平台原始账单】
            </Typography.Link>
            里面的账单流水都归集到了对应的账单项目上；若未归集上可能是未设置账单流水的归集规则或归集规则有误，可以到
            <Typography.Link
              className="text-base"
              onClick={handleToBillProcessingRule}
            >
              【账单处理规则】
            </Typography.Link>
            去检查和操作
          </p>
          <p style={{ textIndent: '2em' }}>
            3、检查当前页面的账单项目和利润表费用项目的绑定关系是否正确（允许多个账单项目绑定统计到一个费用项目上）
          </p>
        </Flex>
      </Flex>
    </Modal>
  );
};
