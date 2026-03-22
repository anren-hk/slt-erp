import type { YTRequest } from '@slt/net';
import type { CooperativeStatusEnum } from '@slt/utils';
import type {
  BasicDistributorMerchantSelectInputVO,
  BasicDistributorMerchantTotalDataResponse,
  DistributorMerchantBatchTagParams,
  DistributorMerchantBatchUpdateDistributorLevelParams,
  DistributorMerchantBatchUpdateSaleParams,
  DistributorMerchantListDTO,
  DistributorMerchantListParams,
  DistributorMerchantToCooperationParams,
  DistributorMerchantUpdateEnableParams,
  ResponseStatisticsTable,
} from './merchant.interface';

/** 我的客户URL */
export const basicDistributorMerchantListUrl =
  '/basic/distributor/merchant/list';

/** 我的客户 */
export const distributorMerchantList = (
  data?: DistributorMerchantListParams,
): YTRequest<DistributorMerchantListDTO> => {
  return {
    url: basicDistributorMerchantListUrl,
    data,
  };
};

/** 客户管理列表合计字段 */
export const basicDistributorMerchantTotalDataService = (
  data?: DistributorMerchantListParams,
): YTRequest<BasicDistributorMerchantTotalDataResponse> => {
  return {
    url: '/basic/distributor/merchant/total/data',
    data,
  };
};

/** 根据id获取客户信息 */
export const distributorMerchantGet = (id?: string): YTRequest<any> => {
  return {
    url: '/basic/distributor/merchant/get',
    data: {
      id,
    },
  };
};

/** 批量更新客户状态 */
export const distributorMerchantBatchUpdateEnable = (
  params: DistributorMerchantUpdateEnableParams,
): YTRequest<any> => {
  return {
    url: '/basic/distributor/merchant/batch/update/enable',
    data: params,
  };
};

/** 终止合作 */
export const distributorMerchantEndCooperation = (
  id: string,
): YTRequest<any> => {
  return {
    url: '/basic/distributor/merchant/end/cooperation',
    data: {
      id,
    },
  };
};

/** 申请合作 */
export const distributorMerchantApplyCooperation = (
  id: string,
): YTRequest<any> => {
  return {
    url: '/basic/distributor/merchant/apply/cooperation',
    data: {
      id,
    },
  };
};
/** 客户撤回申请 */
export const distributorMerchantWithdrawApply = (
  id: string,
): YTRequest<any> => {
  return {
    url: '/basic/distributor/merchant/withdraw/apply',
    data: {
      id,
    },
  };
};
/** 批量添加标签 */
export const distributorMerchantBatchAddTag = (
  params: DistributorMerchantBatchTagParams,
): YTRequest<any> => {
  return {
    url: '/basic/distributor/merchant/batch/add/tag',
    data: params,
  };
};

/** 批量移除标签 */
export const distributorMerchantBatchDelTag = (
  params: DistributorMerchantBatchTagParams,
): YTRequest<any> => {
  return {
    url: '/basic/distributor/merchant/batch/del/tag',
    data: params,
  };
};

/** 批量修改销售 */
export const distributorMerchantBatchUpdateSale = (
  params: DistributorMerchantBatchUpdateSaleParams,
): YTRequest<any> => {
  return {
    url: '/basic/distributor/merchant/batch/update/sale',
    data: params,
  };
};

/** 批量修改客户等级 */
export const distributorMerchantBatchUpdateDistributorLevel = (
  params: DistributorMerchantBatchUpdateDistributorLevelParams,
): YTRequest<any> => {
  return {
    url: '/basic/distributor/merchant/batch/update/distributor/level',
    data: params,
  };
};

/** 修改极速代发 */
export const distributorMerchantUpdateLastProxyDelivery = (params: {
  id: string;
  lastProxyDelivery: boolean;
}): YTRequest<any> => {
  return {
    url: '/basic/distributor/merchant/update/last/proxy/delivery',
    data: params,
  };
};

/** 待审核商家数量 */
export const distributorMerchantWaitAuditCount = (): YTRequest<any> => {
  return {
    url: '/basic/distributor/merchant/wait/audit/count',
  };
};

/** 校验邀请链接是否已经合作 */
export const distributorMerchantCheckToCooperation = (
  code: string,
): YTRequest<boolean> => {
  return {
    url: '/basic/distributor/merchant/check/to/cooperation',
    data: {
      code,
    },
  };
};

/** 邀请链接 供应商去合作 */
export const distributorMerchantToCooperation = (
  params?: DistributorMerchantToCooperationParams,
): YTRequest<any> => {
  return {
    url: '/basic/distributor/merchant/to/cooperation',
    data: params,
  };
};

/** 我的客户下拉 */
export const basicDistributorMerchantSelectInput = (data?: {
  searchKey?: string;
  cooperationStatus?: CooperativeStatusEnum;
  /** 客户类型1-零售2-批发3-分销4-出版社 */
  merchantCustomerTypeList?: number[];
  /** 数据权限控制标识 */
  permission?: boolean;
}): YTRequest<
  ResponseStatisticsTable<BasicDistributorMerchantSelectInputVO>
> => {
  const { permission = true, ...params } = data ?? {};
  return {
    url: `/basic/distributor/merchant/select/input${permission ? '/permission' : ''}`,
    data: params,
  };
};

/** 更新控制信用额度 */
export const distributorMerchantUpdateCreditLimit = (data: {
  id: string;
  controlCredit: boolean;
}): YTRequest<string> => {
  return {
    url: '/basic/distributor/merchant/update/control/enable',
    data,
  };
};

/** 冻结/解冻授信状态 */
export const distributorMerchantUpdateCreditStatus = (data: {
  idList: string[];
  creditEnable: boolean;
}): YTRequest<string> => {
  return {
    url: '/basic/distributor/merchant/batch/update/credit/enable',
    data,
  };
};

/** 客户下拉框数据源 */
export const distributorMerchantSelectInputMore = (data?: {
  searchKey?: string;
  pageQuery?: boolean; //是否需要分页，默认为false可以不传
  page?: number;
  pageSize?: number;
  /** 数据权限控制标识 */
  permission?: boolean;
}): YTRequest<BasicDistributorMerchantSelectInputVO> => {
  const { permission = true, ...params } = data ?? {};
  return {
    url: `/basic/distributor/merchant/select/input/more${permission ? '/permission' : ''}`,
    data: params,
  };
};

/** 获取店铺客户信息 */
export const basicDistributorMerchantGetShopCustomer = (
  shopId: string,
): YTRequest<{
  id: string;
  merchantCustomName?: string;
}> => {
  return {
    method: 'GET',
    url: `/basic/distributor/merchant/get/shop/customer/${shopId}`,
  };
};

/**
 *
 * 供应商单个删除
 */
export const distributorDeleteSaleBill = (params: {
  id: string;
}): YTRequest<boolean> => {
  return {
    url: '/basic/distributor/merchant/delete',
    data: params,
  };
};

export const basicDistributorMerchantSelect = (params: {
  distributorTenantIdIsNull: boolean;
  merchantCustomerType: number[];
}) => {
  return {
    url: '/basic/distributor/merchant/select/input',
    data: params,
  };
};

export const basicDistributorMerchantCheckAlreadyExistRelation = (params: {
  code: string;
}): YTRequest<boolean> => {
  return {
    url: '/basic/distributor/merchant/check/already/exist/relation',
    data: params,
  };
};

export const basicDistributorPriceConfigEnumGoodsSource = (params: {
  code: string;
}): YTRequest<boolean> => {
  return {
    url: '/basic/distribution/price/config/enum/goods/source',
    data: params,
  };
};
