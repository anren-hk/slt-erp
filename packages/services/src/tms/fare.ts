import type { YTRequest } from '@slt/net';
import type {
  AddFareCostTemplateParams,
  FareCalculateParams,
  FareCalculateResultDTO,
  FareCostTemplateDetailDTO,
  FareCostTemplateImportParams,
} from './fare.interface';

/**运费成本模板列表 */
export const fareCostListApi = '/tms/fare/cost/template/list/by/page';

/**新增运费成本模板 */
export const addFareCostTemplate = (
  data: AddFareCostTemplateParams,
): YTRequest<boolean> => {
  return {
    url: '/tms/fare/cost/template/add',
    data,
  };
};

/**编辑运费成本模板 */
export const editFareCostTemplate = (
  data: AddFareCostTemplateParams & { id: string },
): YTRequest<boolean> => {
  return {
    url: '/tms/fare/cost/template/update',
    data,
  };
};

/**运费成本模板模拟计算 */
export const fareCostTemplateCalculate = (
  data: FareCalculateParams,
): YTRequest<FareCalculateResultDTO> => {
  return {
    url: '/tms/fare/cost/template/calc',
    data,
  };
};

/** 查询运费成本模板详情 */
export const queryFareCostTemplate = (data: {
  id: string;
}): YTRequest<FareCostTemplateDetailDTO> => {
  return {
    url: '/tms/fare/cost/template/query',
    data,
  };
};

/** 删除运费成本模板 */
export const deleteFareCostTemplate = (data: {
  id: number;
}): YTRequest<boolean> => {
  return {
    url: '/tms/fare/cost/template/delete',
    data,
  };
};

/** 导入运费成本模板 */
export const FareCostTemplateImport = (
  data: FareCostTemplateImportParams,
): YTRequest<boolean> => {
  return {
    url: '/tms/fare/cost/template/import',
    data,
  };
};
