import { Button, Flex, Form, Spin } from '@slt/base-ui';
import { useStrategyForm } from './useStrategyForm';
import type { StrategyFormProps } from './StrategyForm.types';
import { createStyles } from 'antd-style';

export const StrategyForm = (props: StrategyFormProps) => {
  const {
    form,
    formId,
    formProps,
    echoLoading,
    saveLoading,
    children,
    handleSubmit,
    handleCancel,
  } = useStrategyForm(props);
  const { styles } = useStyles();

  return (
    <Flex vertical className="h-full w-full overflow-hidden">
      <div className={styles.strategy_form_wrap}>
        <Spin spinning={echoLoading}>
          <Form {...formProps} id={formId} enableUnsavedWarning form={form}>
            <Flex vertical className="h-full">
              {children}
            </Flex>
          </Form>
        </Spin>
      </div>
      <Flex
        gap={8}
        className="justify-end border-t border-solid border-fill bg-white p-sm"
      >
        <Button size="large" onClick={handleCancel}>
          取消
        </Button>
        <Button
          type="primary"
          size="large"
          loading={saveLoading}
          onClick={handleSubmit}
        >
          保存
        </Button>
      </Flex>
    </Flex>
  );
};

const useStyles = createStyles(({ token, prefixCls, css }) => {
  return {
    strategy_form_wrap: css`
      flex: 1;
      overflow-y: auto;
      overflow-x: hidden;

      .${prefixCls}-spin-nested-loading,
        .${prefixCls}-spin-container,
        .${prefixCls}-form {
        height: 100%;
      }
    `,
  };
});
