import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type {
  CollectionNameOptionConfigDTO,
  CollectionProps,
} from './Collection.types';
import { useAppContext } from '../provider/BizAppProvider';
import type { BasicFormItemConfigType } from '../form/configForm/ConfigForm.types';
import { isEqual, isNil } from 'lodash-es';
import { Form } from '../form/baseForm/BaseForm';
import { RANGE_FORM_ITEM_TYPE } from '../form/configForm/constants';
import type { CommonRecord } from '@slt/base-utils';

type NameOption = { label: string; value: string };

export const useCollection = (props: CollectionProps) => {
  const {
    nameOptions: rawNameOptions = [],
    initialName,
    disabled,
    labelSelectName,
    basicValueTypeMap,
    isRetainLastValue = false,
    onSelectChange,
  } = props;
  // NOTE: 使用 useState 保持引用
  const [nameOptions, setNameOptions] = useState(rawNameOptions);
  const lastSelectedValueRef = useRef<
    CollectionNameOptionConfigDTO | undefined
  >(undefined);

  const form = Form.useFormInstance();

  useEffect(() => {
    setNameOptions((oldNameOptions) => {
      // 比较rawNameOptions与oldNameOptions是否相同
      if (isEqual(rawNameOptions, oldNameOptions)) {
        return oldNameOptions;
      }
      return rawNameOptions;
    });
  }, [rawNameOptions]);

  const { valueTypeMap: customValueTypeMap } = useAppContext();

  /** 下拉选项 */
  const formItemNameOptions = useMemo(() => {
    return nameOptions.reduce((total: NameOption[], { formItemProps }) => {
      const { label, name } = formItemProps || {};
      if (name && label) {
        total.push({ label, value: name });
      }
      return total;
    }, []);
  }, [nameOptions]);

  const initialFormItemName = useMemo(() => {
    return initialName ?? formItemNameOptions?.[0]?.value;
  }, [initialName, formItemNameOptions]);

  const [selectedName, setSelectedName] = useState<string>(initialFormItemName);

  const selectedItemRules = useMemo(
    () =>
      nameOptions.find((r) => r.formItemProps?.name === selectedName)
        ?.formItemProps?.rules,
    [nameOptions, selectedName],
  );

  /** 当前选中的FormItem name对应的配置项 */
  const selectedNameOption = useMemo(() => {
    return nameOptions.find(
      ({ formItemProps }) => formItemProps.name === selectedName,
    );
  }, [nameOptions, selectedName]);

  lastSelectedValueRef.current = selectedNameOption;

  useEffect(() => {
    if (formItemNameOptions.length) {
      // 查询条件配置内容改变，重置选中的label
      setSelectedName(initialFormItemName);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formItemNameOptions]);

  /** 渲染表单项内容 */
  const renderFormItemContent = useCallback(
    (item?: CollectionNameOptionConfigDTO) => {
      if (isNil(item)) {
        return null;
      }

      const { type, fieldProps, renderFormItem } = item;
      const ele = {
        ...item,
        fieldProps: { disabled, ...fieldProps },
      };

      if (type && customValueTypeMap?.[type]) {
        return customValueTypeMap[type]?.renderFormItem?.(ele) || null;
      }

      return (
        (type && basicValueTypeMap[type as BasicFormItemConfigType]?.(ele)) ||
        renderFormItem?.() ||
        null
      );
    },
    [customValueTypeMap, disabled, basicValueTypeMap],
  );

  const onLabelSelectChange = useCallback(
    (value: string) => {
      onSelectChange?.(value);

      const { type, fieldProps, formItemProps } =
        lastSelectedValueRef.current || {};
      if (type && RANGE_FORM_ITEM_TYPE.includes(type)) {
        const { fieldNames } = fieldProps || {};

        /**切换选项时需清除两个额外input框的值  */
        let obj = {
          [fieldNames?.start]: undefined,
          [fieldNames?.end]: undefined,
        };

        /**切换选项且表单项类型相同时，是否将上一次的值保留为初始值 */
        const currentFormItem =
          (nameOptions.find(
            ({ formItemProps }) => formItemProps.name === value,
          ) as CollectionNameOptionConfigDTO) || {};
        if (
          isRetainLastValue &&
          lastSelectedValueRef.current?.type === currentFormItem?.type
        ) {
          const {
            formItemProps: currentFormItemProps,
            fieldProps: currentFieldProps,
          } = currentFormItem;

          //获取上一次的值
          const formItemValue = form?.getFieldValue(formItemProps?.name) as
            | string[]
            | Date[];
          const formItemValueStart = form?.getFieldValue(
            fieldNames?.start,
          ) as string;
          const formItemValueEnd = form?.getFieldValue(
            fieldNames?.end,
          ) as string;

          obj = {
            ...obj,
            [currentFormItemProps?.name]: formItemValue,
            [currentFieldProps?.fieldNames?.start]: formItemValueStart,
            [currentFieldProps?.fieldNames?.end]: formItemValueEnd,
          } as CommonRecord;
        }

        form?.setFieldsValue(obj);
      }
    },
    [form, isRetainLastValue, nameOptions, onSelectChange],
  );

  return {
    ...props,
    disabled,
    formItemNameOptions,
    selectedName,
    initialName,
    labelSelectName,
    selectedItemRules,
    selectedNameOption,
    setSelectedName,
    renderFormItemContent,
    onLabelSelectChange,
  };
};
