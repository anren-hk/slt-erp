/**
 * @description 数组铺平
 * @param arr 要铺平的原数组
 * @returns 铺平后的数组
 */
export const ArrayFlat = <T extends { [key: string]: any }>(
  arr: T[],
  key = 'children',
): T[] => {
  return arr.reduce((total, item) => {
    return total.concat(
      item[key] ? [item, ...ArrayFlat(item[key] as T[])] : item,
    );
  }, [] as T[]);
};

/**
 * @description 数组铺平，并删除指定key
 * @param arr 要铺平的原数组
 * @returns 铺平后的数组
 */
export const ArrayFlatAndDelete = <T extends { [key: string]: any }>(
  arr: T[],
  key = 'children',
): T[] => {
  return arr.reduce((total, item) => {
    // 如果当前项有子项，则递归调用 ArrayFlat
    if (item[key]) {
      // 使用对象解构排除 'children' 属性，并保留其他属性
      const { [key]: _, ...itemWithoutChildren } = item;
      // 将当前项（不含 'children' 属性）和子项拍平后的结果合并
      return total.concat(
        itemWithoutChildren as unknown as ConcatArray<T>,
        ArrayFlatAndDelete(item[key] as T[], key),
      );
    }
    // 如果当前项没有子项，直接添加到结果中
    return total.concat(item);
  }, [] as T[]);
};
