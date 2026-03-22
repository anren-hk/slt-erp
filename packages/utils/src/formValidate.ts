import { net } from '@slt/net';
import type { FormItemKey } from './types/formItemKey';
import dayjs from 'dayjs';
import { maxInputDecimal } from './constants/values';

const handleTimeValue = (time?: string, end?: string) => {
  if (time) {
    return dayjs(time).format(`YYYY-MM` + (end ? `${end}` : ''));
  } else {
    return undefined;
  }
};

const stripHtmlTags = (html: string): string => {
  return html
    .replace(/<[^>]+>/g, '')
    .replace(/\s+/g, ' ')
    .trim();
};

export const formValidatorWithDefaultPropertyCode = async (
  defaultPropertyCode: FormItemKey,
  value: any,
  type: 'number' | 'string' | 'select' | 'date' | 'richText',
) => {
  if (Boolean(value) || value?.value) {
    const getRealValue = () => {
      switch (type) {
        case 'number': {
          return value.toString();
        }
        case 'select': {
          return value?.value;
        }
        case 'date': {
          return handleTimeValue(value);
        }
        case 'richText': {
          return stripHtmlTags(value);
        }
        default: {
          return value;
        }
      }
    };

    const response = await net.fetch({
      url: '/boss/book/custom/check',
      data: {
        defaultPropertyCode,
        value: getRealValue(),
      },
    });
    if (response.success) {
      return Promise.resolve();
    } else {
      return Promise.reject(response.message);
    }
  } else {
    return Promise.resolve();
  }
};

/**金额超过最大值校验 */
export const maxInputDecimalValidator = async (_: any, value?: number) => {
  if (Number(value || 0) > maxInputDecimal) {
    return Promise.reject('金额超过系统范围');
  }
  return Promise.resolve();
};
