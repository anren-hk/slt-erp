import { Form, InputNumber, Switch } from 'antd';
import {
  maxQuality,
  maxSize,
  maxWH,
  minQuality,
  minSize,
  minWH,
  outputTypeOptions,
  step,
} from '../../../../data';
import { useImageCropperProvider } from '../../../../imageCropperProvider';
import { Select } from '../../../../../select/Select';

/**格式、大小 */
export const ItemCompress = () => {
  const { form, showInitialQuality } = useImageCropperProvider();

  return (
    <Form
      name="imageCompress"
      form={form}
      autoComplete="off"
      labelAlign="left"
      labelCol={{ span: 10 }}
    >
      <Form.Item
        label="图片格式"
        name="fileType"
        className="!mb-sm"
        tooltip="推荐图片格式为jpeg，转换速度更快"
      >
        <Select placeholder="请选择" options={outputTypeOptions} />
      </Form.Item>
      <Form.Item label="文件大小" name="maxSizeMB" className="!mb-sm">
        <InputNumber
          style={{ width: '100%' }}
          min={minSize}
          max={maxSize}
          step={step}
          precision={1}
          placeholder="请输入"
          addonAfter="MB"
        />
      </Form.Item>
      <Form.Item
        label="最大宽高"
        name="maxWidthOrHeight"
        className="!mb-sm"
        tooltip="值越小压缩速度越快"
      >
        <InputNumber
          style={{ width: '100%' }}
          min={minWH}
          max={maxWH}
          precision={0}
          placeholder="请输入"
          addonAfter="PX"
        />
      </Form.Item>
      <Form.Item
        label="图片质量"
        name="initialQuality"
        className="!mb-sm"
        tooltip="值越小图片越模糊（仅图片格式为jpeg、webp有效）"
        initialValue={1}
      >
        <InputNumber
          style={{ width: '100%' }}
          min={minQuality}
          max={maxQuality}
          step={step}
          precision={1}
          placeholder="请输入"
          disabled={!showInitialQuality}
        />
      </Form.Item>
      <Form.Item
        label="锁定宽高"
        name="alwaysKeepResolution"
        valuePropName="checked"
        className="!mb-sm"
        tooltip="开启后图片宽高不变，但压缩速度会变慢"
      >
        <Switch />
      </Form.Item>
    </Form>
  );
};
