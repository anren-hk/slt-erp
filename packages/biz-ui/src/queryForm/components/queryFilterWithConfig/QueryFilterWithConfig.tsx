import {
  Form,
  Input,
  Select,
  Space,
  type FormInstance,
  type FormItemProps,
  type InputProps,
} from '@slt/base-ui';
import { createStyles } from 'antd-style';
import { useEffect, useRef, type ChangeEvent } from 'react';
import { BatchInputModal } from './BatchInputModal';

const { Option } = Select;

type Props = {
  queryForm: FormInstance;
  showConfig?: boolean;
  inputProps?: InputProps;
  formItemProps?: FormItemProps;
  value?: string[];
  onChange?: (value: string[] | undefined) => boolean;
};

/**
 * @deprecated 请使用@slt/base-ui中的QueryFilterWithConfig
 */
export const QueryFilterWithConfig = (props: Props) => {
  const {
    queryForm,
    showConfig = true,
    formItemProps,
    inputProps,
    value,
    onChange,
  } = props;
  const { name, label } = formItemProps || {};

  const vagueValueType = Form.useWatch(`${name}VagueType`, queryForm);
  const prevVagueValueType = useRef(vagueValueType);

  const { styles } = useStyle();

  const triggerChange = (e: ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    if (vagueValueType) {
      // 模糊查询传值为 len =1 的数组
      onChange?.(newValue ? [newValue] : []);
    } else {
      // 精确查询传值为逗号分隔的字符串数组
      onChange?.(newValue ? newValue.split(',').filter(Boolean) : []);
    }
  };

  useEffect(() => {
    if (showConfig && vagueValueType !== prevVagueValueType.current) {
      if (vagueValueType) {
        onChange?.(value?.length ? [value.join(',')] : []);
      } else {
        const splitValue =
          Array.isArray(value) && value.length > 0
            ? value.join(',').split(',').filter(Boolean)
            : [];
        onChange?.(splitValue.length ? splitValue : []);
      }

      prevVagueValueType.current = vagueValueType;
    }
  }, [onChange, showConfig, vagueValueType, value]);

  useEffect(() => {
    if (showConfig) {
      queryForm.setFieldValue(`${name}VagueType`, 0);
    }
  }, [name, queryForm, showConfig]);

  return (
    <Space.Compact className="w-full">
      {showConfig ? (
        <Form.Item name={`${name}VagueType`} noStyle initialValue={0}>
          <Select style={{ minWidth: 88, width: '28%' }}>
            <Option value={0}>精确匹配</Option>
            <Option value={1}>模糊匹配</Option>
          </Select>
        </Form.Item>
      ) : null}
      <Form.Item {...formItemProps} noStyle>
        <Input
          {...inputProps}
          style={{
            width: showConfig ? 'calc(70% + 1px)' : '100%',
          }}
          className={styles.batch_input_query}
          value={value}
          onChange={triggerChange}
          addonAfter={
            vagueValueType ? null : (
              <BatchInputModal
                label={label}
                value={value}
                disabled={inputProps?.disabled}
                onChange={onChange}
              />
            )
          }
        />
      </Form.Item>
    </Space.Compact>
  );
};

const useStyle = createStyles(({ prefixCls, token, css }) => {
  return {
    batch_input_query: css`
      .${prefixCls}-input-affix-wrapper {
        height: 32px;
        border-radius: 0;
      }
      .${prefixCls}-input-group-addon {
        padding: 0 ${token.paddingXXS}px;
      }
    `,
  };
});
