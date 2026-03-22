import React from 'react';
import type { AddOrEditCustomerModalProps } from './AddOrEditCustomerModal.types';
import { ApiSelect, Flex, Form, Input, Modal } from '@slt/base-ui';
import { useAddOrEditCustomerModal } from './useAddOrEditCustomerModal';
import { userLikeName } from '@slt/services';

export const AddOrEditCustomerModal = (props: AddOrEditCustomerModalProps) => {
  const {
    isEdit,
    isBatch,
    open,
    children,
    form,
    loading,
    modalTitle = '新增客户',
    handleInit,
    handleCancel,
    handleFinish,
  } = useAddOrEditCustomerModal(props);

  return (
    <>
      <Flex align="center" onClick={handleInit}>
        {children}
      </Flex>
      <Modal
        type="edit"
        open={open}
        title={modalTitle}
        confirmLoading={loading}
        onOk={() => form.submit()}
        onCancel={handleCancel}
      >
        <Form
          enableUnsavedWarning={false}
          autoComplete="off"
          form={form}
          labelCol={{ span: 4 }}
          wrapperCol={{ span: 18 }}
          onFinish={handleFinish}
        >
          {isBatch ? null : (
            <>
              <Form.Item
                label="账号名"
                name="loginName"
                rules={[
                  { required: true, message: '请输入账号名' },
                  {
                    type: 'string',
                    max: 20,
                    message: '字数限制20字内，不允许重复',
                  },
                ]}
              >
                <Input placeholder="请输入账号名" disabled={isEdit} />
              </Form.Item>
              <Form.Item
                label="公司名称"
                name="tenantName"
                rules={[
                  { required: true, message: '请输入公司名称' },
                  {
                    type: 'string',
                    max: 50,
                    message: '字数限制50字内，不允许重复',
                  },
                ]}
              >
                <Input placeholder="请输入公司名称" />
              </Form.Item>
            </>
          )}
          <Form.Item label="商务经理" name="businessManagerUser">
            <ApiSelect
              allowClear
              labelInValue
              placeholder="请选择商务经理"
              request={userLikeName}
            />
          </Form.Item>
          <Form.Item label="商务专员" name="businessSpecialistUser">
            <ApiSelect
              allowClear
              labelInValue
              placeholder="请选择商务专员"
              request={userLikeName}
            />
          </Form.Item>
          <Form.Item label="产品运营" name="productOperationsUser">
            <ApiSelect
              allowClear
              labelInValue
              placeholder="请选择产品运营"
              request={userLikeName}
            />
          </Form.Item>
          <Form.Item label="技术支持" name="technicalSupportUser">
            <ApiSelect
              allowClear
              labelInValue
              placeholder="请选择技术支持"
              request={userLikeName}
            />
          </Form.Item>
          {/* 1期不做 */}
          {/* {isBatch ? null : (
            <Form.Item label="客户标签" name="customerTagId">
              <ApiSelect
                placeholder="请选择客户标签"
                allowClear
                request={(params) => basicTagListEnable({ ...params, tagType: BasicTagType['租户标签'] })}
              />
            </Form.Item>
          )} */}
        </Form>
      </Modal>
    </>
  );
};
