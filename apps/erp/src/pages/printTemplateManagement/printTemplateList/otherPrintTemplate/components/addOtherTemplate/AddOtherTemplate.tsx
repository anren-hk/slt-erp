import {
  Button,
  Cascader,
  Col,
  Form,
  Input,
  InputNumber,
  Modal,
  Row,
  Switch,
} from '@slt/base-ui';
import { useAddOtherTemplate } from './useAddOtherTemplate';
import { commonInputNumberProps } from '../../../constants';
import type { AddOtherTemplateProps } from '../../../types';

export const AddOtherTemplate = (props: AddOtherTemplateProps) => {
  const { visible, form, treeData, showModal, handleOk, handleCancel } =
    useAddOtherTemplate(props);

  return (
    <>
      <Button type="primary" onClick={showModal} authId="2030">
        新增模板
      </Button>
      <Modal
        type="edit"
        size="s"
        title="新增模板"
        open={visible}
        onOk={handleOk}
        onCancel={handleCancel}
      >
        <Form
          enableUnsavedWarning={false}
          name="addLogisticsTemplate"
          labelWidth={80}
          form={form}
        >
          <Form.Item
            label="模板类型"
            name="templateClassify"
            rules={[{ required: true, message: '请选择模板类型' }]}
          >
            <Cascader
              options={treeData}
              placeholder="请选择模板类型"
              fieldNames={{ label: 'title', value: 'key' }}
            />
          </Form.Item>
          <Form.Item
            label="模板名称"
            name="templateName"
            rules={[{ required: true, message: '请输入模板名称' }]}
          >
            <Input placeholder="请输入模板名称" maxLength={50} />
          </Form.Item>
          <Row>
            <Col span={12}>
              <Form.Item
                label="宽度"
                name="width"
                rules={[{ required: true, message: '请输入宽度' }]}
              >
                <InputNumber {...commonInputNumberProps} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                label="高度"
                name="height"
                rules={[{ required: true, message: '请输入高度' }]}
              >
                <InputNumber {...commonInputNumberProps} />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item label="默认模板" name="preset" initialValue>
            <Switch />
          </Form.Item>
          <Form.Item label="备注" name="remark">
            <Input.TextArea placeholder="请输入备注" maxLength={20} />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
};
