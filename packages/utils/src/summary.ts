import type { CommonRecord } from '@slt/base-utils';
import { bigNumberCalc } from '../../base-utils';
import type { SummaryColumnFields } from '@slt/biz-ui';
import { DEFAULT_AMOUNT } from './constants/values';
import { NO_GLOBAL_COST_AUTH_TEXT } from './constants/auth';

/**
 * @Desc: 根据表格数据，计算指定列数据的总和
 * @return {*} 对象key为字段名，value为求和结果
 * @param {*} data 表格数据
 * @param {SummaryColumnFields[]} fields 需要计算的字段
 */
export const getSummaryByColumn = <T extends CommonRecord>(
  data: T[],
  fields: SummaryColumnFields[],
) => {
  if (!data.length || !fields.length) {
    return {};
  }

  const totalData: CommonRecord = {};
  data.forEach((item, index, arr) => {
    fields.forEach((field) => {
      const { needDecimals = 0, key, costVisible } = field;

      /** 前端控制逻辑 */
      if (typeof costVisible === 'boolean' && !costVisible) {
        totalData[key] = NO_GLOBAL_COST_AUTH_TEXT;
        return;
      }

      // 先判断数据是否被成本权限控制，接口中的数据返回为***
      const hasNoAuthText = arr.some(
        (item) => item[key] === NO_GLOBAL_COST_AUTH_TEXT,
      );
      if (hasNoAuthText) {
        totalData[key] = NO_GLOBAL_COST_AUTH_TEXT;
        return;
      }

      const value = (item[key] || DEFAULT_AMOUNT) + '';
      if (totalData[key]) {
        const sum = bigNumberCalc(`${totalData[key]} + ${value}`, needDecimals);
        totalData[key] = sum;
      } else {
        const sum = bigNumberCalc(`${value}`, needDecimals);
        totalData[key] = sum;
      }
    });
  });
  return totalData;
};
