import {
  Button,
  Checkbox,
  Col,
  Form,
  Input,
  InputNumber,
  MediaUpload,
  Modal,
  Row,
  Select,
  Typography,
} from '@slt/base-ui';
import { commonRegExp } from '@slt/utils';
import { useAddLogisticsResource } from './useAddLogisticsResource';
import type { AddLogisticsResourceProps } from '../../../types';
import { logisticsTypeOptions } from '../../../constants';
import { uploadComponentName } from '@/hooks';

export const AddLogisticsResource = (props: AddLogisticsResourceProps) => {
  const {
    authId,
    id,
    visible,
    form,
    showModal,
    handleOk,
    handleCancel,
    onInputBlur,
    onUploadChange,
  } = useAddLogisticsResource(props);
  return (
    <>
      {id ? (
        <Typography.Link onClick={showModal} authId={authId}>
          编辑
        </Typography.Link>
      ) : (
        <Button type="primary" onClick={showModal} authId={authId}>
          新增
        </Button>
      )}
      <Modal
        type="edit"
        size="l"
        title={`${id ? '编辑' : '新增'}物流资源`}
        open={visible}
        onOk={handleOk}
        onCancel={handleCancel}
      >
        <Form name="add_logistics_resource" labelWidth={90} form={form}>
          <Row>
            <Col span={11}>
              <Form.Item
                label="物流资源名称"
                name="logisticsName"
                rules={[{ required: true, message: '请输入物流资源名称' }]}
              >
                <Input placeholder="请输入物流资源名称" maxLength={30} />
              </Form.Item>
            </Col>
            <Col span={11}>
              <Form.Item
                label="物流资源编码"
                name="logisticsCode"
                rules={[
                  { required: true, message: '请输入物流资源编码' },
                  {
                    pattern: commonRegExp.platformCode,
                    message: '物流资源编码仅支持字母、数字、-',
                  },
                ]}
              >
                <Input placeholder="请输入物流资源编码" maxLength={30} />
              </Form.Item>
            </Col>
          </Row>
          <Row>
            <Col span={11}>
              <Form.Item
                label="物流类型"
                name="logisticsType"
                rules={[{ required: true, message: '请选择物流类型' }]}
              >
                <Select
                  placeholder="请选择物流类型"
                  options={logisticsTypeOptions}
                />
              </Form.Item>
            </Col>
            <Col span={11}>
              <Form.Item
                label=" "
                name="enable"
                initialValue
                valuePropName="checked"
              >
                <Checkbox>是否启用</Checkbox>
              </Form.Item>
            </Col>
          </Row>
          <Row>
            <Col span={11}>
              <Form.Item
                label="物流LOGO"
                name="logisticsLogoUrl"
                rules={[
                  { required: true, message: '请输入平台LOGO' },
                  {
                    pattern: commonRegExp.imageUrl,
                    message: '请输入正确的图片链接',
                  },
                ]}
              >
                <Input placeholder="请输入物流LOGO" onBlur={onInputBlur} />
              </Form.Item>
            </Col>
            <Col span={11}>
              <Form.Item
                label="排序"
                name="sort"
                initialValue={9999}
                rules={[{ required: true, message: '请输入排序' }]}
              >
                <InputNumber
                  placeholder="请输入"
                  precision={0}
                  min={0}
                  max={999999}
                />
              </Form.Item>
            </Col>
          </Row>
          <Row>
            <Col span={11}>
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
        </Form>
      </Modal>
    </>
  );
};
