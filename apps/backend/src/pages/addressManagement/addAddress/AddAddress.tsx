import { Button, Cascader, Form, Input, Modal } from '@slt/base-ui';
import { useAddAddress } from './useAddAddress';
import type { AddAddressProps } from '../types';

export const AddAddress = (props: AddAddressProps) => {
  const {
    isAdd,
    visible,
    form,
    treeData,
    showModal,
    handleOk,
    handleCancel,
    loadTreeData,
  } = useAddAddress(props);
  return (
    <>
      {isAdd ? (
        <Button onClick={showModal} type="primary">
          新增
        </Button>
      ) : (
        <a onClick={showModal}>编辑</a>
      )}
      <Modal
        type="edit"
        size="s"
        title={`${isAdd ? '新增' : '编辑'}行政区划`}
        open={visible}
        onOk={handleOk}
        onCancel={handleCancel}
      >
        <Form name="add_address" form={form}>
          <Form.Item
            label="上级行政区划"
            name="parentIds"
            rules={[{ required: true, message: '请选择上级行政区划' }]}
          >
            <Cascader
              changeOnSelect
              placeholder="请选择上级行政区划"
              options={treeData}
              fieldNames={{ label: 'title', value: 'key' }}
              loadData={loadTreeData}
            />
          </Form.Item>
          <Form.Item
            label="行政区划名称"
            name="addressName"
            rules={[{ required: true, message: '请输入行政区划名称' }]}
          >
            <Input placeholder="请输入行政区划名称" />
          </Form.Item>
          <Form.Item
            label="行政区划编码"
            name="addressCode"
            rules={[{ required: true, message: '请输入行政区划编码' }]}
          >
            <Input placeholder="请输入行政区划编码" />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
};
