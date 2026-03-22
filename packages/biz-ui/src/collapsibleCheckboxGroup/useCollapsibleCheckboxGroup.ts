import { useCallback, useMemo } from 'react';
import type { CollapsibleCheckboxGroupProps, GroupOptionType } from './types';
import type { IOption } from '@slt/base-ui';

export const useCollapsibleCheckboxGroup = (
  props: CollapsibleCheckboxGroupProps,
) => {
  const {
    value = [],
    groupList,
    highLightValue,
    wrapperClassName,
    fieldNames,
    onChange,
    ...restProps
  } = props;

  const { label: fieldLabel = 'label', value: fieldValue = 'value' } =
    fieldNames || {};

  const valueKeys = useMemo(() => value.map((r) => r.value), [value]);

  const allGroupOptions = useMemo(() => {
    return groupList.reduce((total: GroupOptionType[], item) => {
      return [...total, ...item.options];
    }, []);
  }, [groupList]);

  const showEmpty = useMemo(() => !allGroupOptions.length, [allGroupOptions]);

  const defaultActiveKey = useMemo(
    () => groupList.map((r) => r.key),
    [groupList],
  );

  /** 全选 */
  const checkedAll = useMemo(
    () => allGroupOptions.length > 0 && value.length === allGroupOptions.length,
    [allGroupOptions.length, value.length],
  );

  /** 部分勾选 */
  const indeterminate = useMemo(
    () =>
      allGroupOptions.length > 0 &&
      value.length > 0 &&
      value.length < allGroupOptions.length,
    [allGroupOptions.length, value.length],
  );

  const handleChange = useCallback(
    (newCheckedKeys: (string | number)[]) => {
      const checkedOptions = newCheckedKeys.reduce(
        (total: GroupOptionType[], key) => {
          const option = allGroupOptions.find(
            (item) => item[fieldValue] === key,
          );
          if (option) {
            total.push(option);
          }
          return total;
        },
        [],
      );
      const value = checkedOptions.map((r) => ({
        label: r[fieldLabel],
        value: r[fieldValue],
      })) as IOption[];
      onChange?.(value, checkedOptions);
    },
    [onChange, allGroupOptions, fieldValue, fieldLabel],
  );

  const handleCheckAll = useCallback(
    (value: boolean) => {
      const allOptionKeys = allGroupOptions.map((item) => item[fieldValue]);
      handleChange(value ? allOptionKeys : []);
    },
    [allGroupOptions, handleChange, fieldValue],
  );

  const handleOtherGroupCheckedKeys = useCallback(
    (currentGroupKey: string) => {
      /** 其他CheckGroup的所有选项的values */
      const otherGroupOptionKeys = groupList.reduce(
        (total: (string | number)[], item) => {
          if (item.key !== currentGroupKey) {
            const optionKeys = item.options.map((r) => r[fieldValue]);
            total.push(...optionKeys);
          }
          return total;
        },
        [],
      );

      /** 其他CheckGroup里已勾选的values */
      return otherGroupOptionKeys.filter((r) => valueKeys.includes(r));
    },
    [fieldValue, groupList, valueKeys],
  );

  const handleCurrentGroupCheckedKeys = useCallback(
    (currentGroupKey: string) => {
      const { options = [] } =
        groupList.find((r) => r.key === currentGroupKey) || {};
      const optionKeys = options.map((r) => r[fieldValue]);
      return optionKeys.filter((r) => valueKeys.includes(r));
    },
    [fieldValue, groupList, valueKeys],
  );

  const handleOptionGroupChange = useCallback(
    (checkedKeys: string[], groupKey: string) => {
      /** 其他CheckGroup里已勾选的values */
      const otherGroupCheckedKeys = handleOtherGroupCheckedKeys(groupKey);
      /** 新的勾选内容=当前CheckGroup的最新勾选项 + 其他CheckGroup的已勾选项 */
      const newCheckedKeys = [...otherGroupCheckedKeys, ...checkedKeys];
      handleChange(newCheckedKeys);
    },
    [handleOtherGroupCheckedKeys, handleChange],
  );

  const handleCheckCurrentGroup = useCallback(
    (checked: boolean, groupKey: string) => {
      /** 其他CheckGroup里已勾选的values */
      const otherGroupCheckedKeys = handleOtherGroupCheckedKeys(groupKey);
      if (checked) {
        // 全选当前CheckGroup
        const { options = [] } =
          groupList.find((r) => r.key === groupKey) || {};
        const allOptionKeys = options.map((r) => r[fieldValue]);
        handleChange([...otherGroupCheckedKeys, ...allOptionKeys]);
      } else {
        // 取消勾选当前CheckGroup的所有选项
        handleChange(otherGroupCheckedKeys);
      }
    },
    [fieldValue, groupList, handleChange, handleOtherGroupCheckedKeys],
  );

  return {
    ...restProps,
    groupList,
    valueKeys,
    checkedAll,
    indeterminate,
    defaultActiveKey,
    highLightValue,
    wrapperClassName,
    fieldNames,
    showEmpty,
    handleCheckAll,
    handleCurrentGroupCheckedKeys,
    handleOptionGroupChange,
    handleCheckCurrentGroup,
  };
};
