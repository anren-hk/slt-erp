import {
  ApiSelect,
  Button,
  Col,
  Form,
  Input,
  InputNumber,
  LocalSearchSelect,
  Modal,
  Row,
  Switch,
} from '@slt/base-ui';
import { useAddLogisticsTemplate } from './useAddLogisticsTemplate';
import { commonInputNumberProps } from '../../../constants';
import type { AddLogisticsTemplateProps } from '../../../types';
import { tmsLogisticsStandardTemplateChannelPlatform } from '@slt/services';

export const AddLogisticsTemplate = (props: AddLogisticsTemplateProps) => {
  const {
    visible,
    form,
    logisticOptions,
    templateOptions,
    showModal,
    handleOk,
    handleCancel,
    handleValuesChange,
  } = useAddLogisticsTemplate(props);

  return (
    <>
      <Button type="primary" authId="2030" onClick={showModal}>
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
          onValuesChange={handleValuesChange}
        >
          <Form.Item
            label="面单渠道"
            name="channelNo"
            rules={[{ required: true, message: '请选择面单渠道' }]}
          >
            <ApiSelect
              placeholder="请选择面单渠道"
              request={tmsLogisticsStandardTemplateChannelPlatform}
              fieldNames={{
                label: 'channelName',
                value: 'channelCode',
              }}
            />
          </Form.Item>
          <Form.Item
            label="物流公司"
            name="resourceLogisticsId"
            rules={[{ required: true, message: '请选择物流公司' }]}
          >
            <LocalSearchSelect
              allowClear
              options={logisticOptions}
              placeholder="请选择物流公司"
            />
          </Form.Item>
          <Form.Item
            label="标准模板"
            name="standardTemplateId"
            rules={[{ required: true, message: '请选择标准模板' }]}
          >
            <LocalSearchSelect
              allowClear
              options={templateOptions}
              placeholder="请选择标准模板"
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
