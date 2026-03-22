import { parseJSON, type CommonRecord } from '@slt/base-utils';
import { isNil } from 'lodash-es';

/**
 * @Desc: 从对象或对象的extra字段中获取值
 */
export const getValueByExtra = <T>(
  obj: CommonRecord & { extra?: CommonRecord | string },
  key: string,
): T | undefined => {
  if (!obj || !key) {
    return;
  }

  const value = obj[key] as T | undefined;
  if (!isNil(value)) {
    return value;
  }

  const { extra } = obj;
  if (!extra) {
    return;
  }

  let extraOptions: CommonRecord;
  if (typeof extra === 'string') {
    extraOptions = parseJSON(extra, 'object');
  } else {
    extraOptions = extra;
  }

  return extraOptions[key] as T | undefined;
};
