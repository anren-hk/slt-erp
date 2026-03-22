import {
  Button,
  CustomAnchor,
  Flex,
  Form,
  Partition,
  Space,
  useAnchor,
} from '@slt/base-ui';
import { useMemo, useRef } from 'react';
import type { FormLayoutProps } from './types';
import { useActions } from '@/store/system';
import clsx from 'clsx';

export const FormLayout = (props: FormLayoutProps) => {
  const {
    isView,
    rightTopSlot,
    formProps,
    formItemList,
    customFooter,
    showCancelBtn = true,
    showSaveBtn = true,
    customSaveText = '保存',
    onCancel,
    onSave,
  } = props;
  const containerRef = useRef<HTMLDivElement>(null);
  const { getCurrentAnchor, onChange } = useAnchor();
  const { closeActiveTab } = useActions();

  const anchorItems = useMemo(() => {
    return formItemList.map(({ key, href, title }) => ({
      key,
      href,
      title,
    }));
  }, [formItemList]);

  const handleCancel = () => {
    if (onCancel) {
      void onCancel();
      return;
    }

    closeActiveTab();
  };

  const handleSave = () => {
    if (onSave) {
      void onSave();
      return;
    }
    if (formProps?.form) {
      formProps.form.submit();
      return;
    }
    return;
  };

  return (
    <Flex vertical className="h-full w-full overflow-hidden">
      <Flex className="h-full w-full overflow-hidden">
        <CustomAnchor
          showRightBorder={false}
          items={anchorItems}
          getContainer={() => containerRef.current || document.body}
          getCurrentAnchor={getCurrentAnchor}
          onChange={onChange}
        />
        <Flex ref={containerRef} className="w-full overflow-auto">
          <Form {...formProps} className={clsx('w-full', formProps?.className)}>
            {rightTopSlot}
            <Flex vertical gap="small" className="h-full">
              {formItemList.map((item, index) => {
                return (
                  <Partition
                    key={item.key}
                    title={item.title}
                    id={item.key}
                    className={clsx(
                      {
                        'flex-1': index === formItemList.length - 1,
                      },
                      item.partitionProps?.className,
                    )}
                    {...item.partitionProps}
                  >
                    {item.itemElement}
                  </Partition>
                );
              })}
            </Flex>
          </Form>
        </Flex>
      </Flex>
      <Flex className="border-t bg-white p-sm" justify="flex-end">
        {customFooter ? (
          customFooter
        ) : (
          <Space>
            {showCancelBtn ? (
              <Button size="large" onClick={handleCancel}>
                {isView ? '关闭' : '取消'}
              </Button>
            ) : null}
            {showSaveBtn && !isView ? (
              <Button size="large" type="primary" onClick={handleSave}>
                {customSaveText}
              </Button>
            ) : null}
          </Space>
        )}
      </Flex>
    </Flex>
  );
};
