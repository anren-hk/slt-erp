import {
  Flex,
  Form,
  InputNumber,
  Select,
  SysTooltip,
  Typography,
} from '@slt/base-ui';
import {
  maxDateNumber,
  maxDays,
  minDateNumber,
  SettlementRule,
} from '@slt/utils';
import { useEffect, useMemo, useState } from 'react';
import { FIXED_DATE_REPAYMENT_TIP, PERIODIC_REPAYMENT_TIP } from './constants';
import { createStyles } from 'antd-style';

function SettlementCycle() {
  const { styles, cx } = useStyles();
  const [settlementType, setSettlementType] = useState<SettlementRule>();
  const settlementRule = Form.useWatch('settlementRule');

  const selectOptions = [
    {
      label: SettlementRule[1],
      value: SettlementRule.按周期还款,
    },
    {
      label: SettlementRule[2],
      value: SettlementRule.按固定日期还款,
    },
  ];

  const ValueElm = useMemo(() => {
    if (settlementType === SettlementRule.按周期还款) {
      return (
        <>
          <Typography.Text className="mb-lg whitespace-nowrap">
            每
          </Typography.Text>
          <Form.Item
            name="settlementRuleVal"
            rules={[{ required: true, message: '请输入天数' }]}
          >
            <InputNumber
              style={{ width: '80px' }}
              min={minDateNumber}
              max={maxDays}
            />
          </Form.Item>
          <Typography.Text className="mb-lg">天结算</Typography.Text>
        </>
      );
    } else {
      return (
        <>
          <Typography.Text className="mb-lg whitespace-nowrap">
            每月
          </Typography.Text>
          <Form.Item
            name="settlementRuleVal"
            rules={[
              { required: true, message: '请输入日期' },
              {
                type: 'number',
                min: minDateNumber,
                max: maxDateNumber,
                message: '请输入正确的日期',
              },
            ]}
          >
            <InputNumber style={{ width: '80px' }} />
          </Form.Item>
          <Typography.Text className="mb-lg">号结算</Typography.Text>
        </>
      );
    }
  }, [settlementType]);

  const tooltipTitle = useMemo(() => {
    if (!settlementType) {
      return '';
    }
    if (settlementType === SettlementRule.按周期还款) {
      return PERIODIC_REPAYMENT_TIP;
    } else {
      return FIXED_DATE_REPAYMENT_TIP;
    }
  }, [settlementType]);

  useEffect(() => {
    setSettlementType(settlementRule);
  }, [settlementRule]);
  return (
    <Flex gap={36}>
      <Form.Item
        label={
          <Flex>
            <Typography.Text>结算规则</Typography.Text>
            <SysTooltip title={tooltipTitle} />
          </Flex>
        }
        name="settlementRule"
        className="w-[230px]"
      >
        <Select
          options={selectOptions}
          placeholder="请选择"
          onChange={(value) => setSettlementType(value)}
          allowClear
        />
      </Form.Item>
      {settlementType ? (
        <Flex
          gap={4}
          align="center"
          className={`${cx(styles.flex_info)} flex-1`}
        >
          {ValueElm}
        </Flex>
      ) : null}
    </Flex>
  );
}

export default SettlementCycle;

const useStyles = createStyles(({ token, prefixCls, css }) => {
  return {
    flex_info: css`
      .ant-form-item-explain-error {
        white-space: nowrap;
        position: absolute;
      }
    `,
  };
});
