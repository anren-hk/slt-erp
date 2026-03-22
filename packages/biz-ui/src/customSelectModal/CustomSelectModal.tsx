import { forwardRef, useCallback, useImperativeHandle, useState } from 'react';
import { createStyles } from 'antd-style';
import {
  Button,
  Checkbox,
  Flex,
  Form,
  Input,
  Modal,
  Segmented,
  Space,
  TypographyV2,
} from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import type { CustomSelectModalProps, CustomSelectModalRef } from './types';

export const CustomSelectModal = forwardRef<
  CustomSelectModalRef,
  CustomSelectModalProps
>((props, ref) => {
  const {
    title,
    activeKey,
    tabsOptions,
    searchFormItemNode,
    checkAll,
    indeterminate,
    selectedLength,
    onCheckAllChange,
    onInvertSelect,
    onTabChange,
    onSearch,
    onOk,
    onCancel,
  } = props;
  const [open, setOpen] = useState(false);

  const [form] = Form.useForm<CommonRecord>();

  const { styles, cx } = useStyles();

  const showModal = useCallback(() => {
    setOpen(true);
  }, []);

  const handleCancel = useCallback(() => {
    form.resetFields();
    setOpen(false);
    onCancel?.();
  }, [form, onCancel]);

  const handleOk = useCallback(() => {
    handleCancel();
    onOk?.();
  }, [handleCancel, onOk]);

  const getSearchValues = useCallback(() => form.getFieldsValue(), [form]);

  const handleSearch = useCallback(() => {
    const values = getSearchValues();
    onSearch(values);
  }, [getSearchValues, onSearch]);

  useImperativeHandle(
    ref,
    () => ({
      showModal,
      getSearchValues,
    }),
    [getSearchValues, showModal],
  );

  const renderFooter = useCallback(() => {
    return (
      <Flex justify="space-between">
        <span>
          已选
          <span className="px-xxs font-[500] text-primary">
            {selectedLength || 0}
          </span>
          项
        </span>
        <Space>
          <Button onClick={handleCancel}>取消</Button>
          <Button type="primary" onClick={handleOk}>
            确定
          </Button>
        </Space>
      </Flex>
    );
  }, [handleCancel, handleOk, selectedLength]);

  return (
    <Modal
      type="edit"
      size="xl"
      destroyOnClose
      title={title}
      open={open}
      onCancel={handleCancel}
      footer={renderFooter}
    >
      <Flex>
        <Segmented
          options={tabsOptions}
          value={activeKey}
          onChange={onTabChange}
          className={styles.segmented_custom}
        />
      </Flex>
      <Flex justify="space-between" className="py-sm">
        <Space>
          <Checkbox
            indeterminate={indeterminate}
            checked={checkAll}
            onChange={(e) => onCheckAllChange(e.target.checked)}
          >
            全选
          </Checkbox>
          <TypographyV2.Link onClick={onInvertSelect}>反选</TypographyV2.Link>
        </Space>
        <Flex className="flex-1" justify="flex-end">
          <Form
            id="1766644423"
            size="middle"
            form={form}
            autoFocusField={false}
            enableUnsavedWarning={false}
            className={cx(styles.form_custom)}
          >
            <Flex>
              {searchFormItemNode}
              <Form.Item label="" name="searchKey">
                <Input
                  placeholder="请输入搜索关键字"
                  style={{ width: 260 }}
                  onPressEnter={handleSearch}
                />
              </Form.Item>
              <Button type="primary" className="ml-xs" onClick={handleSearch}>
                搜索
              </Button>
            </Flex>
          </Form>
        </Flex>
      </Flex>
      <Flex className="overflow-auto">
        {tabsOptions.map((item) => {
          return item.value === activeKey ? item.children : null;
        })}
      </Flex>
    </Modal>
  );
});

const useStyles = createStyles(({ css, token }) => ({
  form_custom: css`
    .ant-form-item {
      margin-bottom: 0;
    }
  `,
  segmented_custom: css`
    .ant-segmented-item-selected {
      color: ${token.colorPrimary};
    }
  `,
}));
