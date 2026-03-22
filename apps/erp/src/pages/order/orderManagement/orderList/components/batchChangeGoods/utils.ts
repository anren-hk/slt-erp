import type { FormulaGoodsItemDTO, FormulaGroupListDTO } from './types';

export const formatFormulaGoodsInfo = (goodsList: FormulaGoodsItemDTO[]) => {
  return goodsList?.map((item) => {
    return {
      skuId: item?.key,
      skuCode: item?.code,
      goodsNum: item?.goodsNum || 1,
    };
  });
};

export const echoFormulaGoodsInfo = (goodsList: FormulaGoodsItemDTO[]) => {
  return goodsList?.map((item) => {
    return {
      key: item?.skuId,
      code: item?.skuCode,
      goodsNum: item?.goodsNum || 1,
    };
  });
};

export const joinFormula = (list: FormulaGoodsItemDTO[]) => {
  const result = list?.map((item) => {
    return `${item?.code}*${item?.goodsNum || 1}`;
  });
  return result?.join('+');
};

export const formatFormulaDetailList = (detailList: FormulaGroupListDTO[]) => {
  const result = detailList?.map((item) => {
    const left = joinFormula(item?.originalGoods);
    const right = joinFormula(item?.replaceGoods);
    return `${left}=${right}`;
  });

  return result;
};
