import { type ReactNode, useMemo } from 'react';
import { WithdrawRuleEnum } from '../data';
import { Flex, Table, Typography, type TableColumnType } from '@slt/base-ui';
import type { FundPayWithdrawRuleDTO } from '@slt/services';

type ChargingStandardPopoverContentProps = {
  withdrawRule: FundPayWithdrawRuleDTO[];
};

export const ChargingStandardPopoverContent = (
  props: ChargingStandardPopoverContentProps,
) => {
  const { withdrawRule = [] } = props;

  const { ruleOnlyT1, ruleOnlyT0 } = useMemo(() => {
    const { withdrawRule: rules = [] } = withdrawRule[0] || {};
    const onlyOneRule = rules.length === 1;

    return {
      /** 提现规则仅有[T+1提现]时，table不展示[当日到账费率] */
      ruleOnlyT1: onlyOneRule && rules.includes(WithdrawRuleEnum['T+1提现']),
      /** 提现规则仅有[T+0提现]时，table不展示[次日到账费率] */
      ruleOnlyT0: onlyOneRule && rules.includes(WithdrawRuleEnum['T+0提现']),
    };
  }, [withdrawRule]);

  const columns: TableColumnType<FundPayWithdrawRuleDTO>[] = [
    ...(ruleOnlyT1
      ? []
      : [
          {
            title: '当日到账费率',
            dataIndex: 'SingleDayArrivalRate',
            key: 'SingleDayArrivalRate',
            width: 220,
            render: (_: ReactNode, record: FundPayWithdrawRuleDTO) => {
              const { chargeFee, minCharge, maxCharge } = record;
              /** T+0提现定价设置为0 */
              const isZero = String(chargeFee) === '0.00%';

              return (
                <Typography.Text>
                  {isZero
                    ? `0元（无上、下限）`
                    : `${chargeFee}（最低${minCharge}元，最高${maxCharge}元）`}
                </Typography.Text>
              );
            },
          },
        ]),
    ...(ruleOnlyT0
      ? []
      : [
          {
            title: '次日到账费率',
            dataIndex: 'NextDayArrivalRate',
            key: 'NextDayArrivalRate',
            width: 140,
            render: () => {
              return <Typography.Text>0元（无上、下限）</Typography.Text>;
            },
          },
        ]),
    {
      title: '限额',
      dataIndex: 'LimitAmount',
      key: 'LimitAmount',
      width: 100,
      render: (_: ReactNode, record: FundPayWithdrawRuleDTO) => {
        return (
          <Flex vertical>
            <Typography.Text>单笔：{record.singleLimit}万元</Typography.Text>
            <Typography.Text>当日：{record.dailyLimit}万元</Typography.Text>
          </Flex>
        );
      },
    },
  ];

  return (
    <Flex className="w-[480px]">
      <Table
        id="1762937023490"
        className="w-full"
        columns={columns}
        dataSource={withdrawRule}
        pagination={false}
        resizableHeader={false}
      />
    </Flex>
  );
};
