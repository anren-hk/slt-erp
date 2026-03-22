import React from 'react';
import { Form, Radio, Input, Typography, Flex } from '@slt/base-ui';
import type { IConfirmProductStepProps } from './interface';

import DataMove from '../../static/dataMove.svg';
import slt_old from '../../static/sltOld.svg';

const { Text } = Typography;

const ConfirmProductStep: React.FC<IConfirmProductStepProps> = ({
  form,
  onFinish,
}) => {
  return (
    <Flex className="h-full w-full bg-white">
      <Form
        form={form}
        onFinish={onFinish}
        layout="vertical"
        initialValues={{ product: 'old' }}
        className="mx-auto"
        enableUnsavedWarning={false}
      >
        <Flex className="mx-auto" gap={49}>
          <img
            src={DataMove}
            className="m-lg my-auto h-[150px] w-[240px]"
            alt="数据迁移"
          />
          <Flex vertical gap={8}>
            <Text strong className="mb-4 mb-base block text-lg">
              目前系统已支持一键搬移功能，您可以将其它系统的数据搬移到该系统中作为基础数据
            </Text>
            <Form.Item
              name="product"
              label={
                <Typography.Text
                  className="text-lg"
                  style={{ color: '#1F1F1F' }}
                >
                  1、选择需要搬移的产品
                </Typography.Text>
              }
            >
              <Radio.Group>
                <Radio value="old">
                  <Flex gap={8} align="center" justify="center">
                    <img
                      src={slt_old}
                      className="h-[19px] w-[60px]"
                      alt="数据迁移"
                    />
                    <Text>书链通老产品</Text>
                  </Flex>
                </Radio>
              </Radio.Group>
            </Form.Item>
            <Form.Item
              label={
                <Typography.Text className="text-lg">
                  2、输入书链通老产品的管理员登录账号及密码
                </Typography.Text>
              }
              className="mt-8"
            >
              <Form.Item
                name="companyOrMobile"
                rules={[{ required: true, message: '请输入账号名或手机号' }]}
                style={{ width: '330px' }}
              >
                <Input placeholder="请输入账号名或手机号" />
              </Form.Item>
              <Form.Item
                name="password"
                rules={[{ required: true, message: '请输入登录密码' }]}
                style={{ width: '330px' }}
              >
                <Input.Password placeholder="请输入登录密码" />
              </Form.Item>
            </Form.Item>
          </Flex>
        </Flex>
      </Form>
    </Flex>
  );
};

export default React.memo(ConfirmProductStep);
