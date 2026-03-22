import React, { cloneElement, useMemo } from 'react';
import type { PartitionFormPageProps } from './PartitionFormPage.types';
import { Flex } from 'antd';
import { Condition } from '../condition/Condition';
import { Form } from '../form/baseForm/BaseForm';
import { createStyles } from 'antd-style';

/** 表单页布局 */
export const PartitionFormPage = (props: PartitionFormPageProps) => {
  const { formProps, footer, children, topSlot } = props;

  const childrenList = useMemo(
    () => React.Children.toArray(children),
    [children],
  );

  const { styles, cx } = useStyles();

  return (
    <Flex vertical className={styles.partition_form_page}>
      <Flex vertical className={styles.content_wrap}>
        {topSlot}
        <Form {...formProps}>
          {childrenList.map((child, idx) => {
            const lastChild = idx === childrenList.length - 1;
            return cloneElement(child as React.ReactElement, {
              className: cx(
                lastChild ? 'flex-1' : 'mb-xs',
                (child as React.ReactElement).props.className,
              ),
            });
          })}
        </Form>
      </Flex>
      <Condition visible={!!footer}>
        <Flex className={styles.page_footer}>{footer}</Flex>
      </Condition>
    </Flex>
  );
};

const useStyles = createStyles(({ token, css }) => {
  return {
    partition_form_page: css`
      width: 100%;
      height: 100%;
      overflow: hidden;
    `,
    content_wrap: css`
      flex: 1;
      overflow-y: auto;

      .ant-spin-nested-loading {
        width: 100%;
        height: 100%;

        .ant-spin-container {
          width: 100%;
          height: 100%;
        }
      }

      .ant-form {
        flex: 1;
        display: flex;
        flex-direction: column;
        width: 100%;
        height: 100%;
      }
    `,
    page_footer: css`
      padding: 12px;
      border-top: 1px solid ${token.colorBorderSecondary};
      background-color: ${token.colorWhite};

      .ant-btn {
        font-size: ${token.fontSizeLG}px;
        line-height: 40px;
        height: 40px;
        padding: ${token.paddingXS}px 15px;
        border-radius: ${token.borderRadius}px;
      }
    `,
  };
});
