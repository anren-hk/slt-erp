import { DownOutlined, Flex, Typography, UpOutlined } from '@slt/base-ui';
import { createStyles } from 'antd-style';
import { useState } from 'react';
import { Form, Button } from 'antd-mobile';
import { getMobileFormItem } from './utils';
import { MobileFormContextProvider } from './FormContext';
import type { FormComponentProps } from './types';
import type { CommonRecord } from '@slt/base-utils';

export const MobileForm = <T extends CommonRecord>(
  props: FormComponentProps<T>,
) => {
  const {
    form: paramsForm,
    formColumns,
    onFinish,
    beforeReset,
    setRequestParams,
  } = props;
  const [initForm] = Form.useForm<T>();
  const { styles, cx } = useStyles();
  const form = paramsForm || initForm;

  const [open, setOpen] = useState(false);

  const handleReset = () => {
    form.resetFields();
    beforeReset?.();
  };

  const handleFinish = (values: T) => {
    setRequestParams?.(values);
    onFinish(values);
  };

  return (
    <MobileFormContextProvider value={{ form }}>
      <Flex
        className={cx(styles.form_control, open ? styles.open_form_status : '')}
        vertical
        align="center"
      >
        <Form
          layout="horizontal"
          name="formComponent"
          form={form}
          onFinish={handleFinish}
          footer={
            <Flex className="h-[44px]">
              <Button
                block
                type="submit"
                color="primary"
                size="large"
                className="!mr-xs !text-base"
              >
                查询
              </Button>
              <Button
                block
                size="large"
                className="!text-base"
                onClick={handleReset}
              >
                重置
              </Button>
            </Flex>
          }
        >
          {getMobileFormItem(formColumns)}
        </Form>
        <Typography.Link onClick={() => setOpen(!open)}>
          {open ? '收起' : '查看更多'}
          {open ? (
            <UpOutlined className="ml-xxs" />
          ) : (
            <DownOutlined className="ml-xxs" />
          )}
        </Typography.Link>
      </Flex>
    </MobileFormContextProvider>
  );
};

const useStyles = createStyles(({ token, css }) => ({
  form_control: css`
    width: 100%;
    height: 100%;
    padding-bottom: ${token.paddingLG}px;

    .adm-form {
      .adm-list {
        transition: max-height 0.3s ease-out; /* 平滑的过渡效果 */
        max-height: 138px;
        overflow-y: hidden;
      }
    }

    a {
      font-size: 15px;
    }
  `,
  open_form_status: css`
    .adm-form {
      .adm-list {
        transition: max-height 0.3s ease-out; /* 平滑的过渡效果 */
        max-height: none;
      }
    }
  `,
}));
