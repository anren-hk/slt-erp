import { useMemo } from 'react';
import { getPinyinLetter } from '@slt/utils';
import type { CommonRecord } from '@slt/base-utils';

const unrecognizedLetter = '#';

type Props<T> = {
  options?: T[];
  fieldNames?: { label: string; value: string };
};

/**按首字母分组 */
export const useGroupByLetter = <T extends CommonRecord>(props: Props<T>) => {
  const { fieldNames, options } = props;
  const { label: labelName = 'key', value: valueName = 'value' } =
    fieldNames || {};

  const groupedOptions = useMemo(() => {
    try {
      const result = options
        ?.map((option) => {
          const pinyin = getPinyinLetter(option[labelName]).toLowerCase();
          const ChineseAndEnglishReg = /[\u4e00-\u9fa5a-zA-Z]/;
          return {
            ...option,
            // 判断是否以英文或者中文开头
            pinyin: ChineseAndEnglishReg.test(option?.[labelName]?.[0] ?? '')
              ? pinyin
              : '',
          };
        })
        .sort((a, b) => a.pinyin.localeCompare(b.pinyin))
        .reduce<[string, CommonRecord[]][]>((acc, item) => {
          // 特殊字符无法转成拼音或字母的用'#'号 参考的微信联系人列表
          const firstLetter = item.pinyin[0] ?? unrecognizedLetter;
          // 仅保留 label 和 value属性
          const newItem = {
            [labelName]: item?.[labelName] as unknown,
            [valueName]: item?.[valueName] as unknown,
          };
          if (!acc.find(([letter]) => letter === firstLetter)) {
            acc.push([firstLetter, [newItem]]);
          } else {
            acc.find(([letter]) => letter === firstLetter)?.[1].push(newItem);
          }
          return acc;
        }, []);
      if (result?.[0]?.[0] === unrecognizedLetter && result.length > 1) {
        const firstElement = result.shift();
        firstElement && result.push(firstElement);
      }
      return result;
    } catch (error) {
      //
    }
  }, [labelName, options, valueName]);

  return {
    groupedOptions,
  };
};
