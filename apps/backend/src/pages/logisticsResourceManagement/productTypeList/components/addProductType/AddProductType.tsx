import { useCallback } from 'react';
import {
  Button,
  Form,
  Input,
  Modal,
  PlusOutlined,
  Typography,
} from '@slt/base-ui';
import { useAddProductType } from './useAddProductType';
import type { AddProductTypeProps } from '../../../types';

export const AddProductType = (props: AddProductTypeProps) => {
  const { authId, id, visible, form, showModal, handleOk, handleCancel } =
    useAddProductType(props);

  const footer = useCallback(() => {
    return (
      <>
        <Button key="1" onClick={handleCancel}>
          取消
        </Button>
        {!id ? (
          <Button
            key="2"
            type="primary"
            onClick={() => {
              handleOk(false);
            }}
          >
            保存并继续
          </Button>
        ) : null}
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
  }, [handleCancel, handleOk, id]);

  return (
    <>
      {id ? (
        <Typography.Link onClick={showModal} authId={authId}>
          编辑
        </Typography.Link>
      ) : (
        <div className="mb-sm ml-xxl mt-[14px]">
          <Typography.Link onClick={showModal} authId={authId}>
            <PlusOutlined className="mr-xxs" />
            新增产品类型
          </Typography.Link>
        </div>
      )}
      <Modal
        type="edit"
        size="s"
        title={`${id ? '编辑' : '新增'}产品类型`}
        open={visible}
        footer={footer}
        onOk={handleOk}
        onCancel={handleCancel}
      >
        <Form name="add_product_type" form={form}>
          <Form.Item
            label="产品类型名称"
            name="productName"
            rules={[{ required: true, message: '请输入产品类型名称' }]}
          >
            <Input placeholder="请输入产品类型名称" />
          </Form.Item>
          <Form.Item
            label="产品类型代码"
            name="productCode"
            rules={[{ required: true, message: '请输入产品类型代码' }]}
          >
            <Input placeholder="请输入产品类型代码" />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
};
