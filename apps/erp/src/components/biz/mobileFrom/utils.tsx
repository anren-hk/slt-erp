import type { QueryFormListItem } from '@slt/biz-ui';
import { Form, Input } from 'antd-mobile';
import { CollectionInputItem } from './components/CollectionInputItem';
import { InputSelectItem } from './components/InputSelectItem';
import { MultipleSelectItem } from './components/MultipleSelectItem';

/**
 * @Desc: 获取移动端formItem的组件
 * @param {string} type formItem的类型
 * @param {CommonRecord} fieldProps formItem的属性
 * @return {JSX.Element}
 */
export const getMobileFormItemEle = (options: {
  item: QueryFormListItem;
  label?: string | React.ReactNode;
}) => {
  const { item, label } = options;
  const { fieldProps, type, formItemProps } = item;
  const placeholderText = typeof label === 'string' ? label : '';
  switch (type) {
    case 'batchInput':
    case 'input':
      return <Input placeholder={`请输入${placeholderText}`} {...fieldProps} />;
    case 'collection': {
      const { nameOptions = [] } = fieldProps || {};
      const columns = nameOptions.map((nameOption: QueryFormListItem) => {
        const { formItemProps = {} } = nameOption;
        return {
          label: formItemProps.label,
          value: formItemProps.name,
        };
      });
      return <CollectionInputItem pickerColumns={columns} {...fieldProps} />;
    }
    case 'select': {
      const { label, name } = formItemProps || {};
      const { options = [], mode } = fieldProps || {};
      if (mode && mode === 'multiple') {
        return (
          <Form.Item name={name} label={label} onClick={() => void 0}>
            <MultipleSelectItem options={options} fieldProps={fieldProps} />
          </Form.Item>
        );
      }
      return (
        <InputSelectItem
          label={label}
          name={name}
          options={options}
          {...fieldProps}
        />
      );
    }
    default:
      break;
  }
};

/** 获取移动端formItem */
export const getMobileFormItem = (formListItem: QueryFormListItem[]) => {
  return formListItem.map((item) => {
    const { formItemProps, type, fieldProps } = item;
    const { label, name } = formItemProps || {};
    if (!type) {
      return null;
    }

    if (type === 'select') {
      return getMobileFormItemEle({ item, label });
    }

    return (
      <Form.Item key={name} name={name} label={label}>
        {getMobileFormItemEle({ item, label })}
      </Form.Item>
    );
  });
};
