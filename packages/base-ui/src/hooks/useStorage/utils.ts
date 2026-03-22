import { parseJSON } from '@slt/base-utils';
import { decode, encode } from 'js-base64';
import type { AcceptableTypes, AcceptableValue } from './types';

/** 数据base64编码 */
export const encodeData = (strData: string): string => {
  return encode(strData, true);
};

/** 数据base64解码 */
export const decodeData = (base64Data: string) => {
  return decode(base64Data);
};

/** 生成存储的唯一key */
export const getStorageKey = (
  key: string,
  userId: number | undefined,
  type: 'local' | 'session',
) => {
  return `${userId || ''}`.concat(`_${type}StorageKey_`).concat(key);
};

/** 序列化数据 */
export const serializeData = <DataType extends AcceptableValue>(p: {
  value: DataType | undefined;
  type: AcceptableTypes;
  encoded: boolean;
}): string => {
  const { value, type, encoded } = p;

  if (!value) {
    return '';
  }

  let result: string;

  switch (type) {
    case 'string': {
      result = value as string;
      break;
    }
    default: {
      try {
        result = JSON.stringify(value);
        break;
      } catch {
        return '';
      }
    }
  }

  return encoded ? encodeData(result) : result;
};

/** 反序列化数据 */
export const deserializeData = <DataType extends AcceptableValue>(p: {
  value: string;
  type: AcceptableTypes;
  encoded: boolean;
}): DataType | undefined => {
  const { type, encoded } = p;
  let value = p.value;

  if (!value) {
    return undefined;
  }

  if (encoded) {
    value = decodeData(value);
  }

  switch (type) {
    case 'string': {
      return value as DataType;
    }
    default: {
      return parseJSON<DataType>(value, type);
    }
  }
};
