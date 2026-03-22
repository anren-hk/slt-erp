import type { YTRequest } from '@slt/net';
import type {
  ParseResourceDTO,
  RelatedParsingConfirmParams,
} from './resource.interface';

/**
 * 取消关联素材包
 * source 1 商品 2 平台铺货资料
 */
export const basicResourceAssociateCancelResource = (data: {
  ids: string;
  source: number;
}): YTRequest<any> => {
  return {
    url: '/basic/resource/associate/cancel/resource',
    data,
  };
};

/**
 * 关联解析确认(铺货资料 -> 素材包)
 */
export const basicResourceAssociateDistributionToResConfirm = (
  data: RelatedParsingConfirmParams[],
): YTRequest<any> => {
  return {
    url: '/basic/resource/associate/distribution/to/res/confirm',
    data,
  };
};

/**
 * 关联解析确认(商品 -> 素材包)
 */
export const basicResourceAssociateGoodsToResConfirm = (
  data: RelatedParsingConfirmParams[],
): YTRequest<any> => {
  return {
    url: '/basic/resource/associate/goods/to/res/confirm',
    data,
  };
};

/**
 * 获取解析资源包
 */
export const basicResourceAssociateGetFolderParse = (data: {
  id: string;
  source: number;
}): YTRequest<ParseResourceDTO> => {
  return {
    url: '/basic/resource/associate/get/folder/parse',
    data,
  };
};

/**
 * 自动关联解析(资源包 -> 平台铺货资料)
 */
export const basicResourceAssociateAutoParse = (data: {
  associateFromIds: string[];
}): YTRequest<{ dataList: ParseResourceDTO[] }> => {
  return {
    url: '/basic/resource/associate/auto/res/to/pds/associate',
    data,
  };
};

/**
 * 自动关联解析(平台铺货资料 -> 资源包)
 */
export const basicResourceAssociateAutoParsePdsToRes = (data: {
  associateFromIds: string[];
}): YTRequest<{ dataList: ParseResourceDTO[] }> => {
  return {
    url: '/basic/resource/associate/auto/pds/to/res/associate',
    data,
  };
};

/**
 * 自动关联解析(商品 -> 资源包)
 */
export const basicResourceAssociateAutoParseGoodsToRes = (data: {
  associateFromIds: string[];
}): YTRequest<{ dataList: ParseResourceDTO[] }> => {
  return {
    url: '/basic/resource/associate/auto/goods/to/res/associate',
    data,
  };
};
