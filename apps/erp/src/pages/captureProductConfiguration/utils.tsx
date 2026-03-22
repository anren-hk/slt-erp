import type { CommonRecord } from '@slt/base-utils';
import {
  CombineGoodsBaseInfoFieldTypeEnum,
  CombineGoodsSalesSpecFieldTypeEnum,
  GoodSalesSpecFieldTypeEnum,
  GoodsBaseInfoFieldTypeEnum,
  GoodsBookInfoFieldTypeEnum,
} from './constants';

function isExistFieldType(value: number, fieldTypeEnum: CommonRecord): boolean {
  return Object.values(fieldTypeEnum).includes(value);
}

/**
 * 根据字段类型获取商品字段对应规则的分组标题
 * @param fieldType
 * @returns
 */
export const getGoodsGroupingTitle = (fieldType: number) => {
  if (isExistFieldType(fieldType, GoodsBaseInfoFieldTypeEnum)) {
    return '基本信息';
  } else if (isExistFieldType(fieldType, GoodsBookInfoFieldTypeEnum)) {
    return '图书信息';
  } else if (isExistFieldType(fieldType, GoodSalesSpecFieldTypeEnum)) {
    return '销售规格';
  }
};

/**
 * 根据字段类型获取组合商品字段对应规则的分组标题
 * @param fieldType
 * @returns
 */
export const getCombineGoodsGroupingTitle = (fieldType: number) => {
  if (isExistFieldType(fieldType, CombineGoodsBaseInfoFieldTypeEnum)) {
    return '基本信息';
  } else if (isExistFieldType(fieldType, CombineGoodsSalesSpecFieldTypeEnum)) {
    return '销售信息';
  }
};

/**
 * 根据枚举值获取对应的文本值
 */
export function getTextFieldTypeEnum(
  value: number,
  fieldTypeEnum: CommonRecord,
): string | undefined {
  const entries = Object.entries(fieldTypeEnum);
  const foundEntry = entries.find(([key, val]) => val === value);
  return foundEntry ? foundEntry[0] : undefined;
}

/**
 * 将枚举值数组转换为选项数组
 */
export function getOptionsFromGoodsOptionsFieldTypeEnum(
  values: number[],
  fieldTypeEnum: Record<number, string>,
): { label: string; value: number }[] {
  return values.map((value) => {
    const label = fieldTypeEnum[value];
    if (label) {
      return { label, value };
    } else {
      return { label: `${value}`, value };
    }
  });
}

/**
 * 处理包含换行符的情况，将数组中包含换行符的字符串再次按换行符分割
 */
export function getProcessedKeywordList(
  filteredKeywordList: string[],
): string[] {
  return filteredKeywordList.flatMap((item) =>
    item.includes('\n')
      ? item
          .split(/\n+/)
          .map((s) => s.trim())
          .filter((s) => s !== '')
      : [item],
  );
}

/**
 * 获取输入的关键字个数
 */
export function getValidKeywordLength(value: string): number {
  if (!value) {
    return 0;
  }

  const normalizedValue = value.replace(/\n/g, ',');

  return normalizedValue.split(',').filter((code) => code.trim() !== '')
    ?.length;
}
