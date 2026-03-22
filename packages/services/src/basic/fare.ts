import type { YTRequest } from '@slt/net';
import type {
  FareCalculateParams,
  FareCalculateResultDTO,
} from '../tms/fare.interface';
import type {
  AddFareTemplateParams,
  FareTemplateDetailDTO,
} from './fare.interface';

/**运费模板模拟计算 */
export const fareTemplateCalculate = (
  data: FareCalculateParams,
): YTRequest<FareCalculateResultDTO> => {
  return {
    url: '/basic/fare/template/calc',
    data,
  };
};

/** 查询运费模板 */
export const queryFareTemplate = (data: {
  id: string;
}): YTRequest<FareTemplateDetailDTO> => {
  return {
    url: '/basic/fare/template/query',
    data,
  };
};

/** 查询平台资料列表 */
export const platformDataSearchApi =
  '/basic/fare/template/relation/platform/data/search';

/** 查询分销商列表 */
export const distributorSearchApi =
  '/basic/fare/template/relation/distributor/search';

/** 模板关联的平台资料列表 */
export const platformDataListByTemplateApi =
  '/basic/fare/template/relation/platform/data/list/by/page';

/** 模板关联的分销商列表 */
export const distributorListByTemplateApi =
  '/basic/fare/template/relation/distributor/list/by/page';

/**运费模板列表 */
export const fareTemplateListApi = '/basic/fare/template/list/by/page';

/** 新增运费模板 */
export const addFareTemplate = (
  data: AddFareTemplateParams,
): YTRequest<boolean> => {
  return {
    url: '/basic/fare/template/add',
    data,
  };
};

/** 编辑运费模板 */
export const updateFareTemplate = (
  data: Omit<
    AddFareTemplateParams,
    'platformDataIdList' | 'distributorIdList'
  > & { id: string },
): YTRequest<boolean> => {
  return {
    url: '/basic/fare/template/update',
    data,
  };
};

/** 删除运费模板 */
export const deleteFareTemplate = (data: {
  id: string;
}): YTRequest<boolean> => {
  return {
    url: '/basic/fare/template/delete',
    data,
  };
};

/**
 * 批量添加关联
 * @description 分销商和平台资料通过relationType区分
 * 内部将'platformData' | 'distributor' 转换为1 | 2
 */
export const addFareTemplateRelationBatch = (data: {
  templateId: string;
  relationType: 'distributor' | 'platformData';
  ids: string[];
}): YTRequest<boolean> => {
  return {
    url: '/basic/fare/template/relation/batch/add',
    data: {
      ...data,
      relationType: data.relationType === 'platformData' ? 1 : 2,
    },
  };
};

/**
 * 批量删除关联
 * @description 分销商和平台资料通过relationType区分
 * 内部将'platformData' | 'distributor' 转换为1 | 2
 */
export const deleteFareTemplateRelationBatch = (data: {
  templateId: string;
  relationType: 'distributor' | 'platformData';
  ids: string[];
}): YTRequest<boolean> => {
  return {
    url: '/basic/fare/template/relation/batch/delete',
    data: {
      ...data,
      relationType: data.relationType === 'platformData' ? 1 : 2,
    },
  };
};

/** 运费模版下拉列表（分销商类型） */
export const fareTemplateSelectInputDistributor = (data?: {
  searchKey?: string;
}): YTRequest<Array<{ key: string; value: string }>> => {
  return {
    url: '/basic/fare/template/select/input/distributor',
    data,
  };
};

/** 模板下拉框列表（平台资料类型） */
export const fareTemplateSelectInputPlatformData = (data?: {
  searchKey?: string;
}): YTRequest<Array<{ key: string; value: string }>> => {
  return {
    url: '/basic/fare/template/select/input/platform/data',
    data,
  };
};

/** 模版下拉框列表（全部类型） */
export const fareTemplateSelectInputAll = (data?: {
  searchKey?: string;
}): YTRequest<Array<{ key: string; value: string }>> => {
  return {
    url: '/basic/fare/template/select/input/all',
    data,
  };
};

/** 计算商品最小运费 */
export const fareTemplateCalcGoodsMinFreight = (data?: {
  templateId?: string;
  platformDataId?: string;
}): YTRequest<number> => {
  return {
    url: '/basic/fare/template/calc/goods/min/freight',
    data,
  };
};
