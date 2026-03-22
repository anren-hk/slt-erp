import { isEqual, isNil } from 'lodash-es';
import type { CommonRecord } from '@slt/base-utils';
import { Form } from 'antd';
import type { PropsWithChildren, ReactNode } from 'react';
import { useCallback, useEffect, useMemo, useRef } from 'react';
import { useValueTypeMap } from '../hooks/useValueTypeMap';
import { useEditableTableRowContext } from './contexts';
import type { EditableTableCellProps } from './types';
import { PopoverFormItem } from '../popoverFormItem/PopoverFormItem';
import { useAppContext } from '../provider/BizAppProvider';

/** getDisplayTitle 函数类型 */
type GetDisplayTitleFn = (value: unknown) => string | undefined;

/** useGetDisplayTitle Hook 类型 */
type UseGetDisplayTitleHook = () => GetDisplayTitleFn;

/** 默认的 getDisplayTitle Hook，返回 undefined 表示使用默认逻辑 */
const useDefaultGetDisplayTitle: UseGetDisplayTitleHook = () => {
  return useCallback(() => undefined, []);
};

/**
 * @description 可编辑表格 - 单元格
 * @author 安野
 * @date 2024-10-29
 */
export const EditableTableCell = <DataType extends CommonRecord>(
  props: PropsWithChildren<EditableTableCellProps<DataType>>,
) => {
  const {
    children,
    column,
    record,
    index,
    title,
    showPopoverFormItem = false,
    virtual = false,
    getRowKey,
    ...restProps
  } = props;
  const {
    editable = true,
    valueType = 'input',
    key,
    fieldProps,
    fieldPropsWithRecord,
    formItemProps: editTableFormItemProps,
    noFormItem = false,
    renderFormItem,
    render,
  } = column ?? {};

  const formItemProps = useMemo(() => {
    if (typeof editTableFormItemProps === 'function') {
      return editTableFormItemProps(record);
    }
    return editTableFormItemProps;
  }, [editTableFormItemProps, record]);

  const {
    disabledFunc,
    rulesWithRecord,
    rules = [],
    ...restFormItemProps
  } = formItemProps ?? {};

  const valueTypeMap = useValueTypeMap();
  const { valueTypeMap: customValueTypeMap } = useAppContext();
  const { form, showFormItem } = useEditableTableRowContext();
  const lastSyncedValueRef = useRef<{ hasValue: boolean; value: unknown }>({
    hasValue: false,
    value: undefined,
  });

  // 获取自定义 valueType 的 getDisplayTitle Hook，如果没有则使用默认的
  const customConfig = valueType ? customValueTypeMap?.[valueType] : undefined;
  const customUseGetDisplayTitle = customConfig?.useGetDisplayTitle as
    | UseGetDisplayTitleHook
    | undefined;
  const useGetDisplayTitle: UseGetDisplayTitleHook =
    customUseGetDisplayTitle ?? useDefaultGetDisplayTitle;
  const getDisplayTitle = useGetDisplayTitle();

  const newTitle = useMemo(() => {
    // 如果自定义 valueType 提供了 useGetDisplayTitle，则使用它
    if (customUseGetDisplayTitle && key) {
      const value = record[key] as unknown;
      return getDisplayTitle(value);
    }

    // 默认逻辑：使用 render 函数的返回值或 title
    const value = render?.(record, index);
    return (!isNil(value) && typeof value === 'string') ||
      typeof value === 'number'
      ? String(value)
      : title;
  }, [
    index,
    record,
    render,
    title,
    customUseGetDisplayTitle,
    key,
    getDisplayTitle,
  ]);

  const cellContent = useMemo((): ReactNode => {
    if (render) {
      return render(record, index);
    }

    const editableValue =
      typeof editable === 'boolean' ? editable : editable(record, index);
    if (!editableValue || !key) {
      const title = key ? (record[key] as string) : '';
      return virtual ? (
        <span className="truncate" title={title}>
          {children}
        </span>
      ) : (
        children
      );
    }

    const formItemAttr = {
      ...restFormItemProps,
      className: '!mb-0 w-full',
      rules: [...rules, ...(rulesWithRecord?.(record) || [])],
      name: key,
    };

    const renderContent = () => {
      if (valueType && customValueTypeMap?.[valueType]) {
        const customElement = customValueTypeMap[valueType]?.renderFormItem?.({
          fieldProps: {
            // 统一传递 rowKey，组件按需使用
            rowKey: getRowKey?.(record),
            size: 'small',
            ...fieldProps,
            ...(fieldPropsWithRecord ? fieldPropsWithRecord(record, form) : {}),
            disabled: disabledFunc?.(record) || fieldProps?.disabled,
          },
        });
        return customElement || <></>;
      }

      return renderFormItem
        ? renderFormItem(record, index)
        : valueTypeMap[valueType as keyof typeof valueTypeMap]({
            fieldProps: {
              size: 'small',
              ...fieldProps,
              ...(fieldPropsWithRecord
                ? fieldPropsWithRecord(record, form)
                : {}),
              disabled: disabledFunc?.(record) || fieldProps?.disabled,
            },
          });
    };

    // 如果不需要渲染 FormItem，则直接返回字段值
    if (!showFormItem) {
      return record[key] as ReactNode;
    }

    if (noFormItem && renderFormItem) {
      return renderFormItem(record, index);
    }

    if (showPopoverFormItem) {
      return (
        <PopoverFormItem {...formItemAttr}>{renderContent()}</PopoverFormItem>
      );
    } else {
      return <Form.Item {...formItemAttr}>{renderContent()}</Form.Item>;
    }
  }, [
    render,
    editable,
    record,
    index,
    key,
    restFormItemProps,
    rules,
    rulesWithRecord,
    showFormItem,
    noFormItem,
    renderFormItem,
    showPopoverFormItem,
    virtual,
    children,
    valueType,
    customValueTypeMap,
    valueTypeMap,
    fieldProps,
    fieldPropsWithRecord,
    form,
    disabledFunc,
    getRowKey,
  ]);

  useEffect(() => {
    if (!key) {
      return;
    }

    const recordValue = record[key] as unknown;
    const lastSyncedValue = lastSyncedValueRef.current;
    if (
      lastSyncedValue.hasValue &&
      isEqual(lastSyncedValue.value, recordValue)
    ) {
      // record 值未变化
      // lastSyncedValueRef是以record数据为准的，
      // 如果外部有修改，导致record value和formItem自己的value不一致，则以record为准
      if (!isEqual(form?.getFieldValue(key), recordValue)) {
        form?.setFieldValue(key, recordValue);
        void form?.validateFields([key]);
      }
      return;
    }

    const currentValue = form?.getFieldValue(key) as unknown;

    if (!lastSyncedValue.hasValue) {
      // 首次同步：若表单值与 record 不一致，则以 record 为准
      if (!isEqual(currentValue, recordValue)) {
        form?.setFieldValue(key, recordValue);
        void form?.validateFields([key]);
      }

      lastSyncedValueRef.current = { hasValue: true, value: recordValue };
      return;
    }

    // 表单已是最新值，只更新同步基准
    if (isEqual(currentValue, recordValue)) {
      lastSyncedValueRef.current = { hasValue: true, value: recordValue };
      return;
    }

    // 仅当表单值仍停留在上次同步值时，才同步新的 record
    if (isEqual(currentValue, lastSyncedValue.value)) {
      form?.setFieldValue(key, recordValue);
      void form?.validateFields([key]);
      lastSyncedValueRef.current = { hasValue: true, value: recordValue };
      return;
    }

    // 表单值已被用户输入推进，跳过回填，避免覆盖输入
    lastSyncedValueRef.current = { hasValue: true, value: recordValue };
  }, [form, key, record]);

  return (
    <td {...restProps} title={newTitle}>
      {cellContent}
    </td>
  );
};
