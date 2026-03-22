import type { YTRequest } from '@slt/net';
import type {
  CustomFormulaCalculateFactorItem,
  CustomFormulaItem,
} from './customFormula.interface';

/**
 * 自定义公式列表
 */
export const customFormulaList = (): YTRequest<CustomFormulaItem[]> => {
  return {
    url: '/basic/custom/formula/list',
  };
};

/**
 * 自定义公式详情
 */
export const customFormulaDetail = (data: {
  id: string;
}): YTRequest<CustomFormulaItem> => {
  return {
    url: `/basic/custom/formula/get?id=${data.id}`,
  };
};

/**
 * 计算字段列表
 */
export const customFormulaCalculateFactors = (): YTRequest<
  CustomFormulaCalculateFactorItem[]
> => {
  return {
    url: '/basic/custom/formula/calculate/factors',
  };
};

/**
 * 保存自定义公式
 */
export const customFormulaSave = (
  data: Omit<CustomFormulaItem, 'id'> & { id?: string },
): YTRequest<unknown> => {
  return {
    url: '/basic/custom/formula/save',
    data,
  };
};

/**
 * 删除自定义公式
 */
export const customFormulaDelete = (data: {
  id: string;
}): YTRequest<unknown> => {
  return {
    url: `/basic/custom/formula/delete?id=${data.id}`,
  };
};
