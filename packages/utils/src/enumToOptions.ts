/**
 * 将枚举转换为 Select 组件的 options
 * @param enumObj 枚举对象
 * @param OmitKey 需要过滤掉的val
 */
export const enumToOptions = (
  enumObj: Record<string, string | number>,
  omitValue?: Array<string | number>,
) => {
  return Object.entries(enumObj)
    .map(([key, value]) => {
      // 过滤掉数字类型的key
      if (!Number.isNaN(Number(key)) || omitValue?.includes(value)) {
        return undefined;
      }
      return {
        label: key,
        value: value,
      };
    })
    .filter(Boolean) as { label: string; value: string | number }[];
};

type EnumType = { [key: string]: number | string };

/**
 * 根据枚举值获取枚举名称
 * @param value 枚举值
 * @param enumOption 枚举对象
 * @returns 对应的枚举名称，如果未找到则返回空字符串
 */
export const getEnumName = <T extends EnumType>(
  value: number | string,
  enumOption: T,
): string => {
  return Object.keys(enumOption).find((key) => enumOption[key] === value) || '';
};
