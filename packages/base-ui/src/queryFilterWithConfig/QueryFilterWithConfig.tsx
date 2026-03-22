import { useEffect, useMemo, useRef, type ChangeEvent } from 'react';
import { createStyles } from 'antd-style';
import { Space, type FormItemProps, type InputProps } from 'antd';
import { Form } from '../form/baseForm/BaseForm';
import { Input } from '../input/trimInput';
import { BatchInputModal } from './BatchInputModal';
import { Select } from '../select/Select';

type Props = {
  showConfig?: boolean;
  inputProps?: InputProps & {
    /** 精确/模糊匹配FormItem的name
     * @description 不传时默认取formItemProps的name拼接
     */
    vagueTypeName?: string;
  };
  formItemProps?: FormItemProps;
  value?: string[];
  onChange?: (value: string[] | undefined) => boolean;
};

export const QueryFilterWithConfig = (props: Props) => {
  const {
    showConfig = true,
    formItemProps,
    inputProps,
    value,
    onChange,
  } = props;
  const { name, label } = formItemProps || {};
  const { vagueTypeName, ...restInputProps } = inputProps || {};

  const vagueTypeFormItemName = useMemo(
    () => vagueTypeName ?? `${name}VagueType`,
    [name, vagueTypeName],
  );

  const queryForm = Form.useFormInstance();
  const vagueValueType = Form.useWatch(vagueTypeFormItemName, queryForm);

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
      queryForm.setFieldValue(vagueTypeFormItemName, 0);
    }
  }, [vagueTypeFormItemName, queryForm, showConfig]);

  return (
    <Space.Compact className="w-full">
      {showConfig ? (
        <Form.Item name={vagueTypeFormItemName} noStyle initialValue={0}>
          <Select style={{ minWidth: 88, width: '28%' }}>
            <Select.Option value={0}>精确匹配</Select.Option>
            <Select.Option value={1}>模糊匹配</Select.Option>
          </Select>
        </Form.Item>
      ) : null}
      <Form.Item {...formItemProps} noStyle>
        <Input
          {...restInputProps}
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
                disabled={restInputProps?.disabled}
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
