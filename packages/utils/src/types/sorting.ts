import type { CommonRecord } from '@slt/base-utils';
import { isEmpty, isNil } from 'lodash-es';

export type SortOrder = 'descend' | 'ascend' | null;

export enum SortOrderByType {
  /** 升序 */
  Ascend = 1,
  /** 降序 */
  Descend = 2,
}

export type TableSortParams = {
  order: {
    fieldName: string;
    orderBy: SortOrderByType;
  };
};

type SortParams<T> = {
  [key in keyof T]?: SortOrder | string;
};

type SortOrderFieldEnum<T> = {
  [key in keyof T]: number;
};

type SortOrderByEnum = {
  [key in string]: number;
};

/**
 * 排序字段传参解析为后端所需格式
 * ascend: 2,descend: 1
 * @example1
 * 输入：
 * sortParams={ distributeGoodsNum:'ascend' }
 * 输出：{ sortCondition:[ { sortField: 'distributeGoodsNum', sortType: 2 } ]}
 *
 * @example2
 * 输入：
 * sortParams={ distributeGoodsNum:'ascend' }
 * sortOrderFieldEnum={ dailyOrderVolume:1, distributeGoodsNum:2 }
 * 输出：{ sortCondition:[ { sortField: 2, sortType: 2 } ]}
 */
export const formatSortParams = <T>(obj: {
  /**排序参数 */
  sortParams: SortParams<T>;
  /**字段名枚举-特殊字段传参需要传字段名对应的枚举，不能直接传字段名 */
  sortOrderFieldEnum?: SortOrderFieldEnum<T>;
  /**是否排序传参转json字符串-默认为true */
  needStringify?: boolean;
}) => {
  const { sortParams, sortOrderFieldEnum, needStringify = true } = obj;
  /**排序字段key */
  const sortFieldKey = 'sortField';
  /**排序值key */
  const sortTypeKey = 'sortType';
  /**排序枚举值 */
  const sortOrderByEnum: SortOrderByEnum = {
    ascend: 2,
    descend: 1,
  };

  const result: CommonRecord = {};
  for (const item in sortParams) {
    const val = sortParams[item];
    if (!isNil(val) && val !== '') {
      /**特殊字段传参需要传字段名对应的枚举，不能直接传字段名 */
      const newkey = isEmpty(sortOrderFieldEnum)
        ? item
        : sortOrderFieldEnum[item];
      result[sortFieldKey] = newkey;
      result[sortTypeKey] = sortOrderByEnum[val];
    }
  }

  /**排序传参转json字符串 */
  if (needStringify) {
    return handleStringifySortParams(result);
  }

  return result;
};

/**排序传参转json字符串 */
export const handleStringifySortParams = (
  sortParams: CommonRecord,
  key = 'sortCondition',
) => {
  if (!isEmpty(sortParams)) {
    return {
      [key]: JSON.stringify([sortParams]),
    };
  }
  return {};
};

/**将排序参数和其他查询参数拆分 */
export const splitQueryParams = <T extends CommonRecord>(
  /**所有查询条件参数对象 */
  queryParams: T,
  /**排序字段名数组 */
  sortField: Partial<keyof T>[],
  /**需要过滤的字段名数组 */
  filterField: Partial<keyof T>[] = [],
) => {
  const sortParams: Partial<T> = {};
  const restParams: Partial<T> = {};
  for (const key in queryParams) {
    const value = queryParams[key];
    if (!isNil(value) && !filterField.includes(key)) {
      if (sortField.includes(key)) {
        sortParams[key] = value;
      } else {
        restParams[key] = value;
      }
    }
  }
  return { sortParams, restParams };
};
