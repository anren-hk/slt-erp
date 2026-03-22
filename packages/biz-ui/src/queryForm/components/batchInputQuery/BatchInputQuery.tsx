import {
  Form,
  type FormInstance,
  type FormItemProps,
  type InputProps,
} from '@slt/base-ui';
import { createStyles } from 'antd-style';
import { QueryFilterWithConfig } from '../queryFilterWithConfig/QueryFilterWithConfig';

type BatchInputQueryProps = {
  form: FormInstance;
  formItemProps: Omit<FormItemProps, 'shouldUpdate'>;
  inputProps?: InputProps;
};

/**批量查询输入框 */
export const BatchInputQuery = (props: BatchInputQueryProps) => {
  const { form, formItemProps, inputProps } = props;
  const { styles } = useStyles();
  return (
    <Form.Item {...formItemProps} className={styles.batch_input_query}>
      <QueryFilterWithConfig
        showConfig={false}
        queryForm={form}
        inputProps={{
          placeholder: '请输入',
          ...inputProps,
        }}
        formItemProps={formItemProps}
      />
    </Form.Item>
  );
};

export const useStyles = createStyles(({ css, prefixCls }) => {
  return {
    batch_input_query: css`
      .${prefixCls}-input-group-wrapper {
        width: 100% !important;
      }
      .${prefixCls}-input-group-addon {
        background: none;
      }
    `,
  };
});
