import type { YTRequest } from '@slt/net';
import type {
  BasicSupplierMerchantApplyCooperationParams,
  BasicSupplierMerchantInviteRegisterPrinting,
  BasicSupplierMerchantInviteRegisterPrintingHouse,
  BasicSupplierMerchantSelectInputParams,
  MerchantDetailDTO,
  SkuItemList,
  SupplierMerchantBatchTagParams,
  SupplierMerchantBatchUpdateSaleParams,
  SupplierMerchantInviteParams,
  SupplierMerchantListDTO,
  SupplierMerchantListParams,
  SupplierMerchantReviewParams,
  SupplierMerchantUpdateEnableParams,
  SupplierPriceBookListParams,
  SupplierPriceBookVO,
  BasicSupplierMerchantGetRelationStatusParams,
  BasicSupplierMerchantSelectInputVO,
} from './merchant.interface';

/** 我的供应商 */
export const supplierMerchantList = (
  params?: SupplierMerchantListParams,
): YTRequest<SupplierMerchantListDTO> => {
  return {
    url: '/basic/supplier/merchant/list',
    data: params,
  };
};

/** 根据id获取供应商信息 */
export const supplierMerchantGet = (
  id?: string,
): YTRequest<MerchantDetailDTO> => {
  return {
    url: '/basic/supplier/merchant/get',
    data: {
      id,
    },
  };
};

/** 批量更新供应商状态 */
export const supplierMerchantBatchUpdateEnable = (
  params: SupplierMerchantUpdateEnableParams,
): YTRequest<any> => {
  return {
    url: '/basic/supplier/merchant/batch/update/enable',
    data: params,
  };
};

/** 终止合作 */
export const supplierMerchantEndCooperation = (id: string): YTRequest<any> => {
  return {
    url: '/basic/supplier/merchant/end/cooperation',
    data: {
      id,
    },
  };
};
/** 撤回申请 */
export const supplierMerchantWithdrawApply = (id: string): YTRequest<any> => {
  return {
    url: '/basic/supplier/merchant/withdraw/apply',
    data: {
      id,
    },
  };
};

/** 批量添加标签 */
export const supplierMerchantBatchAddTag = (
  params: SupplierMerchantBatchTagParams,
): YTRequest<any> => {
  return {
    url: '/basic/supplier/merchant/batch/add/tag',
    data: params,
  };
};

/** 批量移除标签 */
export const supplierMerchantBatchDelTag = (
  params: SupplierMerchantBatchTagParams,
): YTRequest<any> => {
  return {
    url: '/basic/supplier/merchant/batch/del/tag',
    data: params,
  };
};

/** 批量修改销售 */
export const supplierMerchantBatchUpdateSale = (
  params: SupplierMerchantBatchUpdateSaleParams,
): YTRequest<any> => {
  return {
    url: '/basic/supplier/merchant/batch/update/sale',
    data: params,
  };
};
/** 审核 */
export const supplierMerchantReview = (
  params: SupplierMerchantReviewParams,
): YTRequest<any> => {
  return {
    url: '/basic/supplier/merchant/review',
    data: params,
  };
};
/** 邀请供应商 */
export const supplierMerchantInvite = (
  params: SupplierMerchantInviteParams,
): YTRequest<any> => {
  return {
    url: '/basic/supplier/merchant/invite',
    data: params,
  };
};

/** 待审核商家数量 */
export const supplierMerchantWaitAuditCount = (): YTRequest<any> => {
  return {
    url: '/basic/supplier/merchant/wait/audit/count',
  };
};

/**
 * 我的供应商下拉
 */
export const basicSupplierMerchantSelectInput = (
  data: BasicSupplierMerchantSelectInputParams & {
    /** 数据权限控制标识 */
    permission?: boolean;
  },
): YTRequest<BasicSupplierMerchantSelectInputVO> => {
  const { permission = true, ...params } = data ?? {};
  return {
    url: `/basic/supplier/merchant/select/input${permission ? '/permission' : ''}`,
    data: params,
  };
};

/**
 * 分销商店铺下拉-不需要权限控制
 */
export const basicShopTenantSelectPermissionFromDistributor = (data: {
  distributorId: string;
  tenantId: string;
}): YTRequest<BasicSupplierMerchantSelectInputVO> => {
  return {
    url: `/basic/shop/tenant/select/${data.distributorId}/${data?.tenantId}`,
    data,
  };
};

/**
 * 我的供应商信息
 */
export const basicSupplierMerchantSelectInputMore = (data?: {
  searchKey?: string;
  /** 数据权限控制标识 */
  permission?: boolean;
}): YTRequest<any> => {
  const { permission = true, ...params } = data ?? {};
  return {
    url: `/basic/supplier/merchant/select/input/more${permission ? '/permission' : ''}`,
    data: params,
  };
};

export const basicSupplierMerchantSelect = (data: {
  supplierTenantIdIsNull: boolean;
}) => {
  return {
    url: '/basic/supplier/merchant/select/input',
    data,
  };
};

/**
 * 获取供应商合作状态
 */
export const basicSupplierMerchantGetRelationStatus = (
  supplierBaseInfoId: string,
): YTRequest<BasicSupplierMerchantGetRelationStatusParams> => {
  return {
    url: `/basic/supplier/merchant/get/relation/status/${supplierBaseInfoId}`,
    method: 'GET',
  };
};

/** 客户申请和供应商合作 */
export const basicSupplierMerchantApplyCooperation = (
  data: BasicSupplierMerchantApplyCooperationParams,
): YTRequest<boolean> => {
  return {
    url: '/basic/supplier/merchant/apply/cooperation',
    data,
  };
};

export const basicSupplierMerchantApplyDeleteSaleBill = (params: {
  id: string;
}): YTRequest<boolean> => {
  return {
    url: '/basic/supplier/merchant/delete',
    data: params,
  };
};

export const basicSupplierMerchantInviteRegisterPrintingHouse = (
  data:
    | BasicSupplierMerchantInviteRegisterPrintingHouse
    | BasicSupplierMerchantInviteRegisterPrinting,
): YTRequest<boolean> => {
  return {
    url: '/basic/supplier/merchant/invite/register/printing/house',
    data,
  };
};

export const supplierMerchantCheckAlReadyExistRelation = (data: {
  supplierTenantId: string;
}): YTRequest<boolean> => {
  return {
    url: '/basic/supplier/merchant/check/already/exist/relation',
    data,
  };
};

// 新增供应商价格本
export const supplierPriceBookCreate = (data: {
  supplierIdList: string[];
  skuItemList: SkuItemList[];
}): YTRequest<boolean> => {
  return {
    url: '/basic/supplier/price/book/create',
    data,
  };
};

// 供应商价格表分页查询
export const supplierPriceBookList = (
  data?: SupplierPriceBookListParams,
): YTRequest<SupplierPriceBookVO> => {
  return {
    url: '/basic/supplier/price/book/list',
    data,
  };
};

// 编辑供应商价格本-直接修改
export const supplierPriceBookUpdateDirectly = (data: {
  idList?: string[];
  prePrice?: number;
  discount?: number;
  updateType?: number;
}): YTRequest<boolean> => {
  return {
    url: '/basic/supplier/price/book/update/directly',
    data,
  };
};

// 编辑供应商价格本-公式修改
export const supplierPriceBookUpdateFormula = (
  data: {
    id: string;
    prePrice: number;
  }[],
): YTRequest<boolean> => {
  return {
    url: '/basic/supplier/price/book/update/formula',
    data,
  };
};

// 删除供应商价格本
export const supplierPriceBookDelete = (data: {
  idList?: string[];
}): YTRequest<boolean> => {
  return {
    url: '/basic/supplier/price/book/delete',
    data,
  };
};

// 导入
export const supplierPriceBookImport = (data: {
  fileName?: string;
  fileUrl?: string;
  fileSize?: number;
}): YTRequest<boolean> => {
  return {
    url: `/basic/supplier/price/book/import`,
    data,
  };
};

// 获取商品的折前价格和折扣
export const supplierPriceBookQueryPurchasePrice = (data: {
  supplierId: string;
  skuIdList: string[];
}): YTRequest<
  {
    skuId: string;
    price?: number;
    discount?: number;
  }[]
> => {
  return {
    url: `/basic/supplier/price/book/query/purchase/price`,
    data,
  };
};
