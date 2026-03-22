import type { IndexedNodeConfig } from './List.types';
import { numberToLetterIndex, numberToRomanLowercase } from './utils';

/** 阿拉伯数字为索引 */
const arabicNumerals: IndexedNodeConfig = {
  type: 'arabicNumerals',
};

/** 小写字母为索引 */
const lowercaseLetters: IndexedNodeConfig = {
  type: 'lowercaseLetters',
  generateUtils: numberToLetterIndex,
};

/** 小写罗马数字为索引 */
const lowercaseRomanNumerals: IndexedNodeConfig = {
  type: 'lowercaseRomanNumerals',
  generateUtils: numberToRomanLowercase,
};

/** 有序索引展示顺序 按顺序来展示 */
export const defaultOrderedIndexNodeList = [
  arabicNumerals,
  lowercaseLetters,
  lowercaseRomanNumerals,
];

/** 默认无序列表索引 */
export const defaultUnorderedIndexNodeList = ['•', '◦', '▪'];

/** 默认序列索引 margin right */
export const defaultIndexMarginRight = 12;

/** 一位的index宽度 */
export const singleDigitWidth = 8;

/** 两位的index宽度 */
export const doubleDigitWidth = 10;

/**
 * index 宽度内部定义死，避免外部传入
 * 只需要考虑第一层的宽度就行，之后的存在缩进，一定能展示完整的
 */
export const defaultIndexNodeWidthConfig = [singleDigitWidth, doubleDigitWidth];
