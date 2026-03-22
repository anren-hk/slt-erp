import { Input, Space } from 'antd';
import type {
  CollectionNameOptionConfigDTO,
  CollectionProps,
} from './Collection.types';
import { useCollection } from './useCollection';
import { useCallback, type ReactNode } from 'react';
import { Form } from '../form/baseForm/BaseForm';
import { RANGE_FORM_ITEM_TYPE } from '../form/configForm/constants';
import { createStyles } from 'antd-style';
import { FormItemLabelSelect } from './FormItemLabelSelect';

export const Collection = (props: CollectionProps) => {
  const {
    disabled,
    formItemNameOptions,
    selectedName,
    initialName,
    labelSelectName,
    selectedItemRules,
    formItemProps,
    layout = 'horizontal',
    selectedNameOption,
    renderFormItemContent,
    setSelectedName,
    onLabelSelectChange,
  } = useCollection(props);
  const { styles } = useStyles();

  const { needFormItemWrap = true } = selectedNameOption || {};

  const renderRangeFormItem = useCallback(
    (option?: CollectionNameOptionConfigDTO) => {
      const { fieldProps, type = '' } = option || {};
      if (!RANGE_FORM_ITEM_TYPE.includes(type)) {
        return null;
      }

      const { start = 'start', end = 'end' } = (fieldProps?.fieldNames ||
        {}) as { start?: string; end?: string };
      return (
        <>
          <Form.Item name={start} hidden>
            <Input />
          </Form.Item>
          <Form.Item name={end} hidden>
            <Input />
          </Form.Item>
        </>
      );
    },
    [],
  );

  const renderLabelFormItem = useCallback(
    (formItemProps?: {
      noStyle: boolean;
      label?: string | ReactNode;
      name?: string;
    }) => {
      const { label, name, noStyle } = formItemProps || {};
      return (
        <Form.Item
          name={name || labelSelectName}
          noStyle={noStyle}
          label={label}
        >
          <FormItemLabelSelect
            formItemNameOptions={formItemNameOptions}
            disabled={disabled}
            // initialName={initialName}
            selectedName={selectedName}
            setSelectedName={setSelectedName}
            onChange={onLabelSelectChange}
          />
        </Form.Item>
      );
    },
    [
      disabled,
      formItemNameOptions,
      labelSelectName,
      onLabelSelectChange,
      selectedName,
      setSelectedName,
    ],
  );

  const renderValueFormItem = useCallback(() => {
    return (
      <Form.Item
        noStyle={!needFormItemWrap}
        wrapperCol={{ span: 24 }}
        name={needFormItemWrap ? selectedName : undefined}
        rules={selectedItemRules}
      >
        {renderFormItemContent(selectedNameOption)}
      </Form.Item>
    );
  }, [
    needFormItemWrap,
    renderFormItemContent,
    selectedItemRules,
    selectedName,
    selectedNameOption,
  ]);

  /**上下排列布局 */
  if (layout === 'vertical') {
    return (
      <div className="w-full">
        {renderLabelFormItem({
          ...formItemProps,
          noStyle: false,
        })}
        {renderValueFormItem()}
        {renderRangeFormItem(selectedNameOption)}
      </div>
    );
  }

  return (
    <Space.Compact className={styles.collection_wrap}>
      {renderLabelFormItem({ noStyle: true })}
      <div className="basis-full">{renderValueFormItem()}</div>
      {renderRangeFormItem(selectedNameOption)}
    </Space.Compact>
  );
};

const useStyles = createStyles(({ prefixCls, css }) => {
  return {
    collection_wrap: css`
      width: 100%;

      > .${prefixCls}-select-compact-item {
        .${prefixCls}-select-selector {
          width: 120px;
        }
      }
    `,
  };
});
