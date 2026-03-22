import type { IOption } from '@slt/base-ui';
import { enumToOptions } from '@slt/utils';
import { isNil } from 'lodash-es';
import { NumberFilterType } from './type';

// 互斥对配置：每个数组中的两个值互斥（如果后面有互斥规则直接配就好了）
export const mutualExclusionPairs: [NumberFilterType, NumberFilterType][] = [
  [
    NumberFilterType['不显示实际库存为负'],
    NumberFilterType['只显示实际库存为负'],
  ],
  [
    NumberFilterType['不显示实际库存为0'],
    NumberFilterType['只显示实际库存为0'],
  ],
];

/**
 * 获取数量过滤类型选项，并根据已选择的值禁用互斥选项
 * @param selectedValue 已选择的值，可以是单个值或数组
 * @returns 带有 disabled 状态的选项数组
 */
export const getNumberFilterTypeOptionsWithDisabled = (
  selectedValue: NumberFilterType | NumberFilterType[] | undefined,
): IOption[] => {
  const baseOptions = enumToOptions(NumberFilterType);

  if (isNil(selectedValue)) {
    return baseOptions.map((option) => ({ ...option, disabled: false }));
  }

  // 将单个值或数组统一处理为数组
  const selectedValues = Array.isArray(selectedValue)
    ? selectedValue
    : [selectedValue];

  return baseOptions.map((option) => {
    const optionValue = option.value as NumberFilterType;
    // 检查当前选项是否应该被禁用（如果已选择其互斥选项）
    const disabled = mutualExclusionPairs.some(([a, b]) => {
      const hasA = selectedValues.includes(a);
      const hasB = selectedValues.includes(b);
      return (hasA && optionValue === b) || (hasB && optionValue === a);
    });

    return { ...option, disabled };
  });
};
