import type { CommonRecord } from '@slt/base-utils';
import type { RawValue } from '@slt/utils';
import type { CascaderOptionType } from './types';

/**
 * 根据树结构最后一个节点的value，获取节点路径
 *
 * @example
 * ```
 * const result = findNodeByValue({ targetValue: 3, options });
 *
 * if (result) {
 *   console.log('当前节点（最后一个节点)', result.at(-1));
 *   console.log('路径', result.map(node => node[fieldNames.value]));
 * } else {
 *   console.log('Node not found');
 * }
 * ```
 */
export const findTreePathByValue = (p: {
  targetValue: RawValue;
  options: Array<CommonRecord>;
  fieldNames?: {
    label?: string;
    value?: string;
    children?: string;
  };
}): Array<CascaderOptionType> | undefined => {
  const { targetValue, options, fieldNames } = p;
  const { value: valueKey = 'value', children: childrenKey = 'children' } =
    fieldNames ?? {};

  for (const option of options) {
    if (option[valueKey] === targetValue) {
      return [option];
    }

    const children: Array<CascaderOptionType> | undefined = option[childrenKey];

    if (children?.length) {
      const result = findTreePathByValue({
        targetValue,
        options: children,
        fieldNames,
      });
      if (result) {
        return [option, ...result];
      }
    }
  }

  return undefined;
};
