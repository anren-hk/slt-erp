import type { Dispatch, SetStateAction } from 'react';
import type { AcceptableTypes, AcceptableValue } from './types';

export type UseLocalStorageProps<DataType extends AcceptableValue> = {
  /** 存储在localStorage中的键名 */
  key: string;
  /** 解析后的数据类型，用于初始化返回（默认为`string`） */
  type: AcceptableTypes;
  /** 当localStorage中没有对应值时，会使用该值作为默认值 */
  initialValue?: DataType | (() => DataType);
  /** 用于自定义序列化和反序列化行为的选项 */
  options?: UseLocalStorageOptions<DataType>;
};

export type UseLocalStorageOptions<DataType extends AcceptableValue> = {
  /** 保存数据是否编码（默认`false`） */
  encoded?: boolean;
  /** 存储数据之前的序列化操作（默认存为`JSON`） */
  serializer?: (value: DataType | undefined) => string;
  /** 取回数据之前的反序列化操作（默认作为`JSON`解析） */
  deserializer?: (value: string) => DataType;
};

export type UseLocalStorageReturnType<DataType extends AcceptableValue> = {
  /** 当前存储在`localStorage`中的值 */
  value: DataType | undefined;
  /** 更新当前值；若更新为空字符串，`value`则会返回`initialValue`（若有，反之为`undefined`） */
  setValue: Dispatch<SetStateAction<DataType | undefined>>;
  /** 删除当前值；此时`value`会返回`initialValue`（若有，反之为`undefined`） */
  removeValue: () => void;
};
