import { bigNumberCalc } from '@slt/base-utils';

/**
 * @Desc: 计算数组对象中指定字段的总和,并将计算结果赋值给指定字段
 * @return {Array} 返回计算后的数组
 * @param {number} initValue 初始值
 * @param {Array} data 数据
 * @param {string} resultKey 要得到计算结果的数组对象字段
 * @param {Array} itemKeys 参与计算的数组对象字段
 */
export const getSumToKeyByArray = <T>(
  initValue: string,
  data: T[],
  resultKey: keyof T,
  itemKeys: (keyof T)[],
) => {
  let resultValue = initValue;
  const newData = data.map((item) => {
    const itemValues = itemKeys.map((key) => item[key]) as string[];
    const totalValue = itemValues.reduce((preValue, currentValue) =>
      bigNumberCalc(`${preValue} + ${currentValue}`),
    );
    resultValue = bigNumberCalc(`${resultValue} + ${totalValue}`);
    return {
      ...item,
      [resultKey]: resultValue,
    };
  });
  return newData;
};
