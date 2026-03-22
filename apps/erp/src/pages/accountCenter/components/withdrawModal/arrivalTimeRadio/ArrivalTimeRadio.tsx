import { ArrivalTimeEnum, WithdrawRuleEnum } from '../data';
import { Flex, Radio, Space, Typography } from '@slt/base-ui';
import type { FundPayWithdrawRuleDTO } from '@slt/services';

type ArrivalTimeRadioProps = {
  /** 提现规则 */
  withdrawRuleInfo?: FundPayWithdrawRuleDTO;
  /** 值 */
  value?: string;
  /**  */
  onChange?: (value: ArrivalTimeEnum) => void;
};

export const ArrivalTimeRadio = (props: ArrivalTimeRadioProps) => {
  const { withdrawRuleInfo, value, onChange } = props;
  const { withdrawRule: rules = [] } = withdrawRuleInfo || {};

  const showNextDay =
    !rules.length || rules.includes(WithdrawRuleEnum['T+1提现']);
  const showToday =
    !rules.length || rules.includes(WithdrawRuleEnum['T+0提现']);

  return (
    <Flex vertical className="pt-xxs">
      <Radio.Group value={value} onChange={(e) => onChange?.(e.target.value)}>
        <Space direction="vertical" className="mt-[4px]">
          {showNextDay ? (
            <Radio value={ArrivalTimeEnum.NextDay}>下个工作日24点前到账</Radio>
          ) : null}
          {showToday ? (
            <Radio value={ArrivalTimeEnum.Today}>
              <Typography.Text>
                当日24点前到账
                <Typography.Text className="text-text-secondary">
                  （服务时间：00:00:00-23:59:59）
                </Typography.Text>
              </Typography.Text>
            </Radio>
          ) : null}
        </Space>
      </Radio.Group>
      <Typography.Text type="secondary" className="mt-xs">
        注：实际到账时间以银行时间为准
      </Typography.Text>
    </Flex>
  );
};
