import { useMemo } from 'react';
import { createStyles } from 'antd-style';
import {
  Form,
  Input,
  Radio,
  type FormInstance,
  type FormItemProps,
} from '@slt/base-ui';
import { BatchInputQuery } from '@slt/biz-ui';
import type { CommonRecord } from '@slt/base-utils';

type Props = {
  form: FormInstance<CommonRecord>;
  radioOptions: { label: string; value: number }[];
  /**radio选中某值时，input需要禁用 */
  disabledList: number[];
  radioFormItemProps?: FormItemProps;
  inputFormItemProps?: FormItemProps;
  /**是否使用批量输入框
   * @default false
   */
  showBatchInput?: boolean;
};

/**单选和输入框组合表单 */
export const RadioInputGroupFormItem = (props: Props) => {
  const {
    form,
    radioOptions,
    disabledList = [],
    radioFormItemProps = {},
    inputFormItemProps = {},
    showBatchInput = false,
  } = props;
  const { name: radioName } = radioFormItemProps || {};
  const { name: inputName } = inputFormItemProps || {};

  const { styles } = useStyles();

  const radioValue = Form.useWatch(radioName, form);

  const disabled = useMemo(
    () => disabledList?.includes(+radioValue),
    [disabledList, radioValue],
  );

  return (
    <>
      <Form.Item {...radioFormItemProps}>
        <Radio.Group
          options={radioOptions}
          onChange={() => form.setFieldValue(inputName, undefined)}
        />
      </Form.Item>
      {showBatchInput ? (
        <BatchInputQuery
          form={form}
          formItemProps={inputFormItemProps}
          inputProps={{
            disabled: disabled,
          }}
        />
      ) : (
        <Form.Item className={styles.form_item} {...inputFormItemProps}>
          <Input placeholder="请输入" disabled={disabled} />
        </Form.Item>
      )}
    </>
  );
};

const useStyles = createStyles(({ css, prefixCls }) => {
  return {
    form_item: css`
      .${prefixCls}-col {
        flex: 0 !important;
      }
    `,
  };
});
