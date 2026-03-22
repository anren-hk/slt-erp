import React from 'react';
import {
  Checkbox,
  Condition,
  Flex,
  Form,
  Switch,
  Typography,
} from '@slt/base-ui';

/** 金融服务设置内容 */
export const FinanceServiceContent = (props: { openFinance?: boolean }) => {
  const { openFinance } = props;

  return (
    <>
      <Form.Item label="金融服务" style={{ marginBottom: 8 }}>
        <Flex align="center" gap={8}>
          <Form.Item name="openFinance" noStyle valuePropName="checked">
            <Switch />
          </Form.Item>
          <Typography.Text type="secondary">
            包含账户中心、交易管理、收支明细功能
          </Typography.Text>
        </Flex>
      </Form.Item>
      <Condition visible={!!openFinance}>
        <Form.Item
          label=" "
          wrapperCol={{ span: 14, className: 'py-xs pl-sm bg-fill-tertiary' }}
        >
          <Flex align="center" gap={12}>
            <Typography.Text>金融产品</Typography.Text>
            <Form.Item
              name="openEasyInvest"
              noStyle
              valuePropName="checked"
              initialValue
            >
              <Checkbox>易投流</Checkbox>
            </Form.Item>
          </Flex>
        </Form.Item>
      </Condition>
    </>
  );
};
