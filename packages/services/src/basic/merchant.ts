import type { YTRequest } from '@slt/net';
import type {
  MerchantRelationSaveParams,
  MerchantRelationUpdateParams,
  MerchantInfoParam,
  MerchantGetDefaultReceiveMailingInfo,
  MerchantRelationImportParams,
} from './merchant.interface';

import type { AddressRecognitionData } from '../common.types';
/** 新增客户/新增供应商 */
export const merchantRelationSave = (
  params: MerchantRelationSaveParams,
): YTRequest<any> => {
  return {
    url: '/basic/merchant/relation/save',
    data: params,
  };
};
/** 修改客户/修改供应商 */
export const merchantRelationUpdate = (
  params: MerchantRelationUpdateParams,
): YTRequest<any> => {
  return {
    url: '/basic/merchant/relation/update',
    data: params,
  };
};
/** 获取分销商联系信息*/
export const merchantRelationInfoGet = (): YTRequest<any> => {
  return {
    url: '/basic/merchant/distributor/apply/info/get',
    method: 'get',
  };
};
export const merchantRelationInfoSet = (
  params: MerchantInfoParam,
): YTRequest<any> => {
  return {
    url: '/basic/merchant/distributor/apply/info/save',
    data: params,
  };
};

/**查询客户默认收货信息 */
export const merchantGetDefaultReceiveInfo = (
  consumerId: string,
): YTRequest<AddressRecognitionData> => {
  return {
    method: 'GET',
    url: `/basic/merchant/mailing/info/get/default/receive/mailing/info/${consumerId}`,
  };
};

/** 修改客户/供应商协同状态 */
export const basicMerchantBaseInfoUpdateBillSynergy = (data: {
  id: string;
  billSynergy: boolean;
}): YTRequest<boolean> => {
  return {
    url: `/basic/merchant/base/info/update/bill/synergy`,
    data,
  };
};
/** 修改分销商库存同步状态 */
export const basicMerchantBaseInfoUpdateBillStockSync = (data: {
  id: string;
  distributorStockSync: boolean;
}): YTRequest<boolean> => {
  return {
    url: `/basic/merchant/relation/update/stock/sync`,
    data,
  };
};

/**查询所有往来单位下拉（包含供应商、物流商、分销商） */
export const basicMerchantBaseInfoSelectInput = (data: {
  searchKey?: string;
  /** 是否做数据权限控制 */
  permission?: boolean;
}): YTRequest<any> => {
  const { permission = true, ...params } = data ?? {};
  return {
    url: `/basic/merchant/base/info/select/input${permission ? '/permission' : ''}`,
    data: params,
  };
};

/** 查询供应商的默认收货地址 */
export const basicMerchantMailingInfoGetDefaultReceiveMailingInfo = (
  merchantBaseInfoId: string,
): YTRequest<MerchantGetDefaultReceiveMailingInfo> => {
  return {
    url: `/basic/merchant/mailing/info/get/default/receive/mailing/info/${merchantBaseInfoId}`,
    method: 'GET',
  };
};

/** 查询供应商的采购税率|客户的销售税率 */
export const basicMerchantBaseInfoQueryTax = (data: {
  id: number | string;
}): YTRequest<number> => {
  return {
    url: '/basic/merchant/base/info/query/tax',
    data,
  };
};

/** 导入供应商、分销商 */
export const basicMerchantRelationImport = (
  data: MerchantRelationImportParams,
): YTRequest<boolean> => {
  return {
    url: '/basic/merchant/relation/import',
    data,
  };
};
