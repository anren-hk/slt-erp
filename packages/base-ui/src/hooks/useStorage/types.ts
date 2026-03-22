/** 可接受的存值类型 */
export type AcceptableValue = string | Array<unknown> | Record<string, any>;

/** 解析后的数据类型 */
export type AcceptableTypes = 'string' | 'array' | 'object';

export type StorageContext = {
  userId: number | undefined;
};
