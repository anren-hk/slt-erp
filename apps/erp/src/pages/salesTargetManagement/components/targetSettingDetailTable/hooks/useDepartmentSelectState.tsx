import type { IOption } from '@slt/base-ui';
import { useDepartments } from '@slt/biz-ui';
import type { DepartmentListAllDTO } from '@slt/services';
import { useMemo, useState } from 'react';

const flattenDepartments = (data: DepartmentListAllDTO[]): IOption[] => {
  const result: IOption[] = [];

  function traverse(items: DepartmentListAllDTO[]) {
    items.forEach((item) => {
      // 将当前项转换为新的格式
      const transformed: IOption = {
        value: item.key,
        label: item.title,
      };

      // 添加到结果数组
      result.push(transformed);

      // 如果有children，递归处理
      if (item.children && item.children.length > 0) {
        traverse(item.children);
      }
    });
  }

  traverse(data);
  return result;
};

export const useDepartmentSelectState = () => {
  const { departmentOptions: options, reload: reloadDepartments } =
    useDepartments();
  const [selectedDepartmentOptions, setSelectedDepartmentOptions] = useState<
    IOption[]
  >([]);

  const departmentOptions = useMemo(() => {
    // 将options转换为格式为{ value: string, label: string }的对象数组，并且需要将children里面的铺平到最外层
    return flattenDepartments(options);
  }, [options]);

  const updateDepartmentSelection = (options?: IOption[] | null) => {
    if (!options || options.length === 0) {
      return;
    }

    setSelectedDepartmentOptions((prev) => {
      // 合并新旧选项，去重
      const newOptions = [...prev];
      options.forEach((newOption) => {
        const index = newOptions.findIndex(
          (opt) => opt.value === newOption.value,
        );
        if (index > -1) {
          newOptions[index] = newOption;
        } else {
          newOptions.push(newOption);
        }
      });

      return newOptions;
    });
  };

  const removeSelectedDepartment = (options?: IOption[] | null) => {
    if (!options || options.length === 0) {
      return;
    }

    setSelectedDepartmentOptions((prev) => {
      const removeValues = new Set(options.map((opt) => opt.value));
      return prev.filter((opt) => !removeValues.has(opt.value));
    });
  };

  const removeSelectedDepartmentAll = () => {
    setSelectedDepartmentOptions([]);
  };

  const getDepartmentOptions = (currentValue?: IOption[]): IOption[] => {
    // 获取当前选中项的value集合
    const currentValues = new Set(
      currentValue?.map((item) => item.value) || [],
    );
    // 获取已选中项的value集合
    const selectedValues = new Set(
      selectedDepartmentOptions.map((item) => item.value),
    );

    return (
      departmentOptions?.map((option) => {
        // 检查当前选项是否已被选择（排除当前值数组中的项）
        const isDisabled =
          selectedValues.has(option.value) && !currentValues.has(option.value);

        return {
          ...option,
          disabled: isDisabled,
        };
      }) ?? []
    );
  };

  return {
    selectedDepartmentOptions,
    updateDepartmentSelection,
    removeSelectedDepartment,
    removeSelectedDepartmentAll,
    getDepartmentOptions,
    reloadDepartments,
  };
};
