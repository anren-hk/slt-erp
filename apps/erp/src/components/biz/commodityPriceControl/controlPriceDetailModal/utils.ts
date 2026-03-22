import { isNil } from 'lodash-es';

export const getControlPriceRangeText = (priceControl: {
  controlPriceStart?: number | string;
  controlPriceEnd?: number | string;
}) => {
  // 没有价格
  const noStartPrice =
    isNil(priceControl.controlPriceStart) ||
    priceControl.controlPriceStart === '-1';
  const noEndPrice =
    isNil(priceControl.controlPriceEnd) ||
    priceControl.controlPriceEnd === '-1';

  if (noStartPrice && noEndPrice) {
    return '-';
  }
  // 当仅设置了最低价，控价范围显示为“最低价：X”
  if (!noStartPrice && noEndPrice) {
    return `最低价：${priceControl.controlPriceStart}`;
  }
  // 当仅设置了最高价，控价范围显示为“最高价：X”
  if (noStartPrice && !noEndPrice) {
    return `最高价：${priceControl.controlPriceEnd}`;
  }
  // 当设置了最低价、最高价，控价范围和原有显示一致为“最低价 ～ 最高价”
  return `${priceControl.controlPriceStart} ～ ${priceControl.controlPriceEnd}`;
};
