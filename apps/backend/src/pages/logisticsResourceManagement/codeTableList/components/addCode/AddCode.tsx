import { useCallback } from 'react';
import {
  Button,
  Form,
  Input,
  Modal,
  PlusOutlined,
  Select,
  Typography,
} from '@slt/base-ui';
import { useAddCode } from './useAddCode';
import type { AddCodeProps } from '../../../types';
import { CodeType } from '../../../constants';

export const AddCode = (props: AddCodeProps) => {
  const {
    authId,
    type,
    btnText,
    visible,
    form,
    platformOptions,
    wayBillChannelOptions,
    showModal,
    handleOk,
    handleCancel,
  } = useAddCode(props);

  const footer = useCallback(() => {
    return (
      <>
        <Button key="1" onClick={handleCancel}>
          取消
        </Button>
        <Button
          key="2"
          type="primary"
          onClick={() => {
            handleOk(false);
          }}
        >
          保存并继续
        </Button>
        <Button
          key="3"
          type="primary"
          onClick={() => {
            handleOk();
          }}
        >
          保存
        </Button>
      </>
    );
  }, [handleCancel, handleOk]);

  return (
    <>
      <Typography.Link onClick={showModal} authId={authId} className="ml-sm">
        <PlusOutlined className="mr-xxs" />
        {btnText}
      </Typography.Link>
      <Modal
        type="edit"
        size="s"
        title={btnText}
        open={visible}
        onCancel={handleCancel}
        footer={footer}
      >
        <Form name="add_code" form={form}>
          {type === CodeType.DeliveryCode ? (
            <>
              <Form.Item
                label="平台类型"
                name="platformInfo"
                rules={[{ required: true, message: '请选择平台类型' }]}
              >
                <Select
                  placeholder="请选择平台类型"
                  fieldNames={{ label: 'key' }}
                  labelInValue
                  options={platformOptions}
                  filterOption={(input, option) => {
                    return (option?.key ?? '')
                      .toLowerCase()
                      .includes(input.toLowerCase());
                  }}
                />
              </Form.Item>
              <Form.Item
                label="发货代码"
                name="platformShippingCode"
                rules={[{ required: true, message: '请输入发货代码' }]}
              >
                <Input placeholder="请输入发货代码" />
              </Form.Item>
            </>
          ) : (
            <>
              <Form.Item
                label="面单渠道"
                name="waybillChannelInfo"
                rules={[{ required: true, message: '请选择面单渠道' }]}
              >
                <Select
                  placeholder="请选择面单渠道"
                  fieldNames={{ label: 'key' }}
                  labelInValue
                  options={wayBillChannelOptions}
                  filterOption={(input, option) => {
                    return (option?.key ?? '')
                      .toLowerCase()
                      .includes(input.toLowerCase());
                  }}
                />
              </Form.Item>
              <Form.Item
                label="面单代码"
                name="waybillCode"
                rules={[{ required: true, message: '请输入面单代码' }]}
              >
                <Input placeholder="请输入面单代码" />
              </Form.Item>
            </>
          )}
        </Form>
      </Modal>
    </>
  );
};
