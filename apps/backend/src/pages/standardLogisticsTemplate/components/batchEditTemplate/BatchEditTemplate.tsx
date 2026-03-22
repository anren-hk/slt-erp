import {
  Button,
  Col,
  Flex,
  Form,
  Input,
  InputNumber,
  LocalSearchSelect,
  MediaUpload,
  Modal,
  Row,
  Switch,
} from '@slt/base-ui';
import { commonRegExp } from '@slt/utils';
import { useBatchEditTemplate } from './useBatchEditTemplate';
import type { BatchEditTemplateProps } from '../../types';
import { uploadComponentName } from '@/hooks';
import { templateTypeOptions, waybillImgUrlName } from '../../constants';

const inputNumberProps = {
  addonAfter: 'mm',
  min: 1,
  max: 999,
  precision: 0,
};

export const BatchEditTemplate = (props: BatchEditTemplateProps) => {
  const {
    visible,
    form,
    isLoading,
    showModal,
    handleOk,
    handleCancel,
    onInputBlur,
    onUploadChange,
  } = useBatchEditTemplate(props);

  return (
    <>
      <Button onClick={showModal} authId="988">
        批量修改
      </Button>
      <Modal
        type="edit"
        size="l"
        title="批量修改"
        open={visible}
        confirmLoading={isLoading}
        onOk={handleOk}
        onCancel={handleCancel}
      >
        <Form name="batchEditTemplate" labelWidth={100} form={form}>
          <Form.Item label="面单尺寸：" style={{ marginBottom: 0 }}>
            <Flex gap={20}>
              <Col span={11}>
                <Form.Item label="宽度" name="waybillWidth">
                  <InputNumber {...inputNumberProps} />
                </Form.Item>
              </Col>
              <Col span={11}>
                <Form.Item label="高度" name="waybillHeight">
                  <InputNumber {...inputNumberProps} />
                </Form.Item>
              </Col>
            </Flex>
          </Form.Item>
          <Form.Item label="自定义区尺寸：" style={{ marginBottom: 0 }}>
            <Flex gap={20}>
              <Col span={11}>
                <Form.Item label="宽度" name="customizeWidth">
                  <InputNumber {...inputNumberProps} />
                </Form.Item>
              </Col>
              <Col span={11}>
                <Form.Item label="高度" name="customizeHeight">
                  <InputNumber {...inputNumberProps} />
                </Form.Item>
              </Col>
            </Flex>
          </Form.Item>
          <Form.Item label="模板类型" name="templateType">
            <LocalSearchSelect
              options={templateTypeOptions}
              placeholder="请选择模板类型"
              className="!w-[296px]"
            />
          </Form.Item>
          <Row>
            <Col span={23}>
              <Form.Item
                label="预览图片"
                name={waybillImgUrlName}
                rules={[
                  {
                    pattern: commonRegExp.imageUrl,
                    message: '请输入正确的图片链接',
                  },
                ]}
              >
                <Input placeholder="请输入图片链接" onBlur={onInputBlur} />
              </Form.Item>
            </Col>
          </Row>
          <Row>
            <Col span={24}>
              <Form.Item
                label=" "
                name={uploadComponentName}
                extra="建议上传图片比例为1:1，大小2M以内"
              >
                <MediaUpload
                  showPasteArea={false}
                  maxSingleSize={2}
                  onChange={onUploadChange}
                />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item label="启用状态" name="enable" initialValue>
            <Switch />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
};
