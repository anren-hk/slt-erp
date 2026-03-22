import type { YTRequest } from '@slt/net';
import type { TaobaoSchemaDTO } from './platformTaobao.interface';
import type {
  CheckTMProductChooseParams,
  TMProductByMerchantDTO,
  TMProductByNameDTO,
} from './tm.interface';
/**
 * 天猫获取匹配产品规则
 */
export const getTMProductMatchSchema = (data: {
  platformCategoryId: string;
}): YTRequest<{ decryptAttributeData: TaobaoSchemaDTO[] }> => {
  return {
    url: '/basic/tm/rollout/product/rule/get',
    data,
  };
};

/**
 * 天猫获取匹配产品
 */
export const getTMProduct = (data: {
  platformCategoryId: string;
  propValues: string;
}): YTRequest<TMProductByNameDTO[]> => {
  return {
    url: '/basic/tm/rollout/product/get',
    data,
  };
};

export const getTMProductByName = (data: {
  platformCategoryId?: string;
  keyword?: string;
  spuIdList?: string[];
}): YTRequest<TMProductByNameDTO[]> => {
  return {
    url: '/basic/tm/rollout/product/get/by/name',
    data,
  };
};

export const checkTMProductChoose = (
  data: CheckTMProductChooseParams,
): YTRequest<TMProductByNameDTO> => {
  return {
    url: '/basic/tm/rollout/product/choose/check',
    data,
  };
};

export const getTMProductByMerchant = (data: {
  platformCategoryId: string;
  keyword: string;
}): YTRequest<TMProductByMerchantDTO[]> => {
  return {
    url: '/basic/tm/rollout/product/get/merchant',
    data,
  };
};
