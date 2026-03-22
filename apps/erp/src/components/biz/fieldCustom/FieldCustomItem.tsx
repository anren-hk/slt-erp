import {
  Col,
  DatePicker,
  Form,
  Input,
  InputNumber,
  inputNumberProps,
  SysTooltip,
} from '@slt/base-ui';
import type { FieldCustomBusinessType } from '@slt/utils';
import {
  FieldCustomFieldType,
  maxInputPrice,
  negativeInputPrice,
} from '@slt/utils';
import { getFieldCustomTitle } from './utils';
import type { GoodsInfoFieldCustomSetting } from '@slt/services';
import { useStyles } from './useStyle';

export const FieldCustomItem = ({
  setting,
  disabled,
  businessType,
}: {
  setting: GoodsInfoFieldCustomSetting;
  disabled: boolean;
  businessType: FieldCustomBusinessType;
}) => {
  const { fieldType, fieldCode, fieldName, displayName, required } = setting;

  const { styles } = useStyles();

  if (fieldType === FieldCustomFieldType.数值) {
    return (
      <Col span={6}>
        <Form.Item
          className={styles.fieldCustomFormItem}
          label={
            <div className="inline-flex items-center">
              {displayName}
              <SysTooltip
                title={`${getFieldCustomTitle(businessType)}-${fieldName}`}
                wrapperClassName="self-start"
                className="h-[32px] cursor-help"
              />
            </div>
          }
          name={['customFieldValueRequestMap', fieldCode]}
          rules={
            required
              ? [{ required: true, message: `请输入${displayName}` }]
              : undefined
          }
        >
          <InputNumber
            placeholder="请输入"
            disabled={disabled}
            min={negativeInputPrice}
            max={maxInputPrice}
            {...inputNumberProps.unitPrice}
          />
        </Form.Item>
      </Col>
    );
  }

  if (fieldType === FieldCustomFieldType.日期) {
    return (
      <Col span={6}>
        <Form.Item
          className={styles.fieldCustomFormItem}
          label={
            <div className="inline-flex items-center">
              {displayName}
              <SysTooltip
                title={`${getFieldCustomTitle(businessType)}-${fieldName}`}
                wrapperClassName="self-start"
                className="h-[32px] cursor-help"
              />
            </div>
          }
          name={['customFieldValueRequestMap', fieldCode]}
          rules={
            required
              ? [{ required: true, message: `请选择${displayName}` }]
              : undefined
          }
        >
          <DatePicker
            placeholder="请选择"
            style={{ width: '100%' }}
            disabled={disabled}
          />
        </Form.Item>
      </Col>
    );
  }

  return (
    <Col span={6}>
      <Form.Item
        className={styles.fieldCustomFormItem}
        label={
          <div className="inline-flex items-center">
            {displayName}
            <SysTooltip
              title={`${getFieldCustomTitle(businessType)}-${fieldName}`}
              wrapperClassName="self-start"
              className="h-[32px] cursor-help"
            />
          </div>
        }
        name={['customFieldValueRequestMap', fieldCode]}
        rules={
          required
            ? [{ required: true, message: `请输入${displayName}` }]
            : undefined
        }
      >
        <Input
          placeholder="请输入"
          disabled={disabled}
          showCount
          maxLength={100}
        />
      </Form.Item>
    </Col>
  );
};
