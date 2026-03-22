import { EyeInvisibleOutlined, EyeTwoTone } from '@ant-design/icons';
import { Checkbox, DatePicker, InputNumber, Radio, Rate, Switch } from 'antd';
import { Select } from '../select/Select';
import type { ReactElement } from 'react';
import { useMemo } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { Cascader } from '../cascader/Cascader';
import type {
  BasicFormItemConfigType,
  FormItemConfigDTO,
} from '../form/configForm/ConfigForm.types';
import { inputNumberProps } from '../form/configForm/constants';
import { getDateTimeRanges } from '../form/configForm/utils';
import { RangeInputNumber } from '../input/rangeInputNumber/RangeInputNumber';
import { Input } from '../input/trimInput';
import { LifespanRangePicker } from '../lifespanRangePicker/LifespanRangePicker';
import PlainText from '../plainText/PlainText';
import { ApiSelect } from '../select/apiSelect/ApiSelect';
import { ApiTableSelect } from '../select/apiTableSelect/ApiTableSelect';
import { LocalSearchSelect } from '../select/localSearchSelect/LocalSearchSelect';
import { FileUpload } from '../upload/fileUpload/FileUpload';
import { MediaUpload } from '../upload/mediaUpload/MediaUpload';
import { SingleImageUpload } from '../upload/mediaUpload/SingleImageUpload';
import { SpecialCountsInput } from '../input/specialCountsInput/SpecialCountsInput';
import dayjs from 'dayjs';
import { SmallImageUpload } from '../upload/mediaUpload/SmallImageUpload';
import { AttachmentUpload } from '../upload/attachmentUpload/AttachmentUpload';
import { WangEditor } from '../wangEditor/WangEditor';
import { QueryFilterWithConfig } from '../queryFilterWithConfig/QueryFilterWithConfig';
import { CustomSegmented } from '../customSegmented/CustomSegmented';
import { RangePicker } from '../picker/rangePicker/RangePicker';
import { RangePickerWithExternalOptions } from '../picker/rangePickerWithExternalOptions/RangePickerWithExternalOptions';

/**
 * 基础表单项类型映射，注意此方法在Collection组件中有使用
 */
export const useBasicValueTypeMap = () => {
  const valueTypeMap = useMemo<
    Record<BasicFormItemConfigType, (config: FormItemConfigDTO) => ReactElement>
  >(() => {
    return {
      plainText: ({ fieldProps }) => {
        return <PlainText {...fieldProps} />;
      },
      input: ({ fieldProps, formItemProps }) => {
        const { password, ...otherProps } = fieldProps || {};
        const { label = '' } = formItemProps || {};

        return password ? (
          <Input.Password
            placeholder={`请输入${label}`}
            {...otherProps}
            iconRender={(visible) =>
              visible ? <EyeTwoTone /> : <EyeInvisibleOutlined />
            }
          />
        ) : (
          <Input placeholder={`请输入${label}`} {...fieldProps} />
        );
      },
      specialCountsInput: ({ fieldProps, formItemProps }) => {
        const { label = '' } = formItemProps || {};
        return (
          <SpecialCountsInput placeholder={`请输入${label}`} {...fieldProps} />
        );
      },
      textarea: ({ fieldProps, formItemProps }) => {
        const { label = '' } = formItemProps || {};
        return (
          <Input.TextArea
            placeholder={`请输入${label}`}
            autoSize={{ minRows: 3, maxRows: 6 }}
            {...fieldProps}
          />
        );
      },
      select: ({ fieldProps, formItemProps }) => {
        const { label = '' } = formItemProps || {};
        return (
          <Select
            optionFilterProp="label"
            placeholder={`请选择${label}`}
            {...fieldProps}
          />
        );
      },
      localSearchSelect: ({ fieldProps, formItemProps }) => {
        const { label = '' } = formItemProps || {};
        return (
          <LocalSearchSelect placeholder={`请选择${label}`} {...fieldProps} />
        );
      },
      apiSelect: ({ fieldProps, formItemProps }) => {
        const { label = '' } = formItemProps || {};
        return (
          <ApiSelect
            placeholder={`请选择${label}`}
            request={fieldProps?.request}
            {...fieldProps}
          />
        );
      },
      apiTableSelect: ({ fieldProps, formItemProps }) => {
        const { label = '' } = formItemProps || {};
        return (
          <ApiTableSelect
            placeholder={`请选择${label}`}
            request={fieldProps?.request}
            selectTableProps={fieldProps?.selectTableProps}
            {...fieldProps}
          />
        );
      },
      inputNumber: ({ fieldProps, formItemProps }) => {
        const { label = '' } = formItemProps || {};
        return (
          <InputNumber
            style={{ width: '100%' }}
            placeholder={`请输入${label}`}
            {...fieldProps}
          />
        );
      },
      inputNumberPrice: ({ fieldProps, formItemProps }) => {
        const { label = '' } = formItemProps || {};
        return (
          <InputNumber
            style={{ width: '100%' }}
            placeholder={`请输入${label}`}
            {...fieldProps}
            {...inputNumberProps.price}
          />
        );
      },
      inputNumberUnitPrice: ({ fieldProps, formItemProps }) => {
        const { label = '' } = formItemProps || {};
        return (
          <InputNumber
            style={{ width: '100%' }}
            placeholder={`请输入${label}`}
            {...fieldProps}
            {...inputNumberProps.unitPrice}
          />
        );
      },
      inputNumberWeight: ({ fieldProps, formItemProps }) => {
        const { label = '' } = formItemProps || {};
        return (
          <InputNumber
            style={{ width: '100%' }}
            placeholder={`请输入${label}`}
            {...fieldProps}
            {...inputNumberProps.weight}
          />
        );
      },
      inputNumberInt: ({ fieldProps, formItemProps }) => {
        const { label = '' } = formItemProps || {};
        return (
          <InputNumber
            style={{ width: '100%' }}
            placeholder={`请输入${label}`}
            {...fieldProps}
            {...inputNumberProps.int}
          />
        );
      },
      rangeInputNumber: ({ fieldProps }) => (
        <RangeInputNumber {...fieldProps} />
      ),
      radio: ({ fieldProps }) => <Radio.Group {...fieldProps} />,
      checkbox: ({ fieldProps }) => <Checkbox {...fieldProps} />,
      checkboxGroup: ({ fieldProps }) => <Checkbox.Group {...fieldProps} />,
      switch: ({ fieldProps }) => <Switch {...fieldProps} />,
      rate: ({ fieldProps }) => <Rate {...fieldProps} />,
      cascader: ({ fieldProps }) => <Cascader {...fieldProps} />,
      datePicker: ({ fieldProps }) => {
        // 是否需要最小日期
        const { needMinDate } = fieldProps || {};
        return (
          <DatePicker
            style={{ width: '100%' }}
            minDate={needMinDate ? dayjs('1990') : undefined}
            {...fieldProps}
          />
        );
      },
      rangePicker: ({ fieldProps }) => {
        const {
          showRanges = true,
          ranges = undefined,
          needMinDate,
        } = fieldProps || {};
        const dateRanges = showRanges ? getDateTimeRanges() : ranges;
        return (
          <RangePicker
            minDate={needMinDate ? dayjs('1990') : undefined}
            presets={dateRanges}
            style={{ width: '100%' }}
            {...fieldProps}
          />
        );
      },
      quickRangePicker: ({ fieldProps }) => {
        const {
          showRanges = true,
          ranges = undefined,
          needMinDate,
        } = fieldProps || {};
        const dateRanges = showRanges ? getDateTimeRanges() : ranges;
        return (
          <RangePickerWithExternalOptions
            minDate={needMinDate ? dayjs('1990') : undefined}
            presets={dateRanges}
            style={{ width: '100%' }}
            {...fieldProps}
          />
        );
      },
      fileUpload: ({ fieldProps }) => <FileUpload {...fieldProps} />,
      mediaUpload: ({ fieldProps }) => <MediaUpload {...fieldProps} />,
      singleImageUpload: ({ fieldProps }) => (
        <SingleImageUpload {...fieldProps} />
      ),
      smallImageUpload: ({ fieldProps }) => (
        <SmallImageUpload {...fieldProps} />
      ),
      attachmentUpload: ({ fieldProps }) => (
        <AttachmentUpload {...fieldProps} />
      ),
      lifespanRangePicker: ({ fieldProps }) => (
        <LifespanRangePicker {...fieldProps} />
      ),
      segmented: ({ fieldProps }) => {
        const { options, ...restProps } = fieldProps ?? {};
        return <CustomSegmented {...restProps} options={options} />;
      },
      editor: ({ fieldProps }) => {
        return (
          <WangEditor
            {...fieldProps}
            editorId={fieldProps?.editorId ?? uuidv4()}
          />
        );
      },
      batchInput: ({ fieldProps, formItemProps }) => {
        const { showConfig, ...restInputProps } = fieldProps || {};
        const { label = '' } = formItemProps || {};

        return (
          <QueryFilterWithConfig
            showConfig={showConfig}
            inputProps={{
              placeholder: `请输入${label}`,
              ...restInputProps,
            }}
            formItemProps={formItemProps}
          />
        );
      },
    };
  }, []);

  return valueTypeMap;
};
