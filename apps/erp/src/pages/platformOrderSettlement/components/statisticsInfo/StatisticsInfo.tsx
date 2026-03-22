import {
  Condition,
  Divider,
  Flex,
  IconFont,
  SysTooltip,
  Typography,
} from '@slt/base-ui';
import type { PlatformStatementSumDTO } from '@slt/services';

const statisticsConfig = [
  {
    key: 'receive',
    title: '订单应收',
    icon: 'icon-shifadingdanshu',
    flex: 1,
    data: [
      {
        label: '订单金额 (元)',
        name: 'orderAmount',
        tooltip: '取列表所有类型=销售的订单金额合计',
      },
      {
        label: '售后金额 (元)',
        name: 'afterSaleAmount',
        tooltip: '取列表所有类型=售后的售后金额合计',
      },
      {
        label: '实际应收 (元)',
        name: 'actualReceivable',
        tooltip: '实际应收=订单金额-售后金额',
      },
    ],
  },
  {
    key: 'intoAccount',
    title: '账单到账',
    icon: 'icon-shifadingdanjine',
    flex: 1,
    data: [
      {
        label: '交易收入 (元)',
        name: 'tradeIncome',
        tooltip: '取列表所有类型=销售的账单金额合计',
      },
      {
        label: '交易退款 (元)',
        name: 'tradeRefund',
        tooltip: '取列表所有类型=售后的账单金额合计',
      },
      {
        label: '账单金额 (元)',
        name: 'billAmount',
        tooltip: '账单金额=交易收入-交易退款',
      },
    ],
  },
  {
    key: 'settlement',
    title: '订单应收核销',
    icon: 'icon-xiaoshoudingdanshu',
    flex: 2,
    data: [
      {
        label: '订单笔数',
        name: 'orderCount',
      },
      {
        label: '已核销笔数',
        name: 'writeOffCount',
      },
      {
        label: '未核销笔数',
        name: 'unWriteOffCount',
      },
      {
        label: '已核销金额 (元)',
        name: 'writeOffAmount',
      },
      {
        label: '未核销金额 (元)',
        name: 'unWriteOffAmount',
        tooltip: '未核销金额=订单金额+售后金额-已核销金额',
      },
    ],
  },
];

type Props = {
  settleStatisticsInfo?: PlatformStatementSumDTO;
  refreshTime?: string;
};

export const StatisticsInfo = (props: Props) => {
  const { settleStatisticsInfo, refreshTime = '' } = props;

  return (
    <Flex
      vertical
      flex={1}
      gap={12}
      className="rounded-sm bg-fill-quaternary p-sm"
    >
      <Typography.Text type="secondary">
        数据更新至：{refreshTime}（每天9:00及13:00做一次对账及核销更新）
      </Typography.Text>
      <Flex flex={1} gap={12} align="center">
        {statisticsConfig.map((item, idx) => (
          <>
            <Flex key={item.key} flex={item.flex} gap={12} className="h-[84px]">
              <Flex vertical flex={1} gap={12}>
                <Flex align="center" gap={4}>
                  <IconFont type={item.icon} className="text-lg" />
                  <Typography.Text className="text-base font-[500]">
                    {item.title}
                  </Typography.Text>
                </Flex>
                <Flex justify="space-between" align="center">
                  {item.data.map((r, index) => (
                    <Flex vertical key={index} align="center">
                      <Typography.Text className="text-lg font-[500]">
                        {settleStatisticsInfo?.[
                          r.name as keyof PlatformStatementSumDTO
                        ] ?? '0'}
                      </Typography.Text>
                      <SysTooltip
                        title={r?.tooltip}
                        showTooltipIcon={!!r?.tooltip}
                        className="text-text-tertiary"
                      >
                        <Typography.Text type="secondary">
                          {r.label}
                        </Typography.Text>
                      </SysTooltip>
                    </Flex>
                  ))}
                </Flex>
              </Flex>
              <Condition visible={item.key === 'settlement'}>
                <Flex
                  vertical
                  className="rounded-sm bg-error-bg-hover px-xs py-sm"
                >
                  <Typography.Text type="danger">
                    注：未核销金额中包含2部分
                  </Typography.Text>
                  <Typography.Text type="danger">
                    1、对账有差异造成未核销&nbsp;
                    {settleStatisticsInfo?.unWriteOffDifference ?? '0'}
                  </Typography.Text>
                  <Typography.Text type="danger">
                    2、平台未打款造成未核销&nbsp;
                    {settleStatisticsInfo?.unWriteOffPlatformNotPaid ?? '0'}
                  </Typography.Text>
                </Flex>
              </Condition>
            </Flex>
            <Condition visible={idx < statisticsConfig.length - 1}>
              <Divider type="vertical" className="h-[44px] text-fill" />
            </Condition>
          </>
        ))}
      </Flex>
    </Flex>
  );
};
