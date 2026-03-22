import type { YTRequest } from '@slt/net';
import { net } from '@slt/net';
import type { BatchOperationResultVO } from '../../common.types';
import type {
  AddOrEditFinanceSettleTypeParams,
  FinanceSettleTypeConfigPageQueryDTO,
  FinanceSettleTypeConfigPageQueryParams,
  FinanceSettleAccountPageQueryParams,
  FinanceSettleAccountDTO,
  AddOrEditSettleAccountParams,
  FinanceSettleOptionDTO,
  FinanceSettleAccountOptionDTO,
} from './settle.interface';
import type { MerchantType } from '@slt/utils';

/** 结算方式列表 */
export const financeSettleTypeConfigPageQuery = (
  params?: FinanceSettleTypeConfigPageQueryParams,
): YTRequest<FinanceSettleTypeConfigPageQueryDTO[]> => {
  return {
    url: '/basic/finance/settle/type/config/page/query',
    data: params,
  };
};

/** 删除结算方式(单条) */
export const financeSettleTypeConfigDelete = (params?: {
  id: number | string;
}) =>
  net.fetch<boolean>({
    url: '/basic/finance/settle/type/config/delete',
    data: params,
  });

/** 删除结算方式(批量) */
export const financeSettleTypeConfigBatchDelete = (params?: {
  ids: string;
}): YTRequest<BatchOperationResultVO> => {
  return {
    url: '/basic/finance/settle/type/config/batch/delete',
    data: params,
  };
};

/** 停用结算方式 */
export const financeSettleTypeConfigBatchDisable = (params?: {
  ids: string;
}): YTRequest<BatchOperationResultVO> => {
  return {
    url: '/basic/finance/settle/type/config/batch/disable',
    data: params,
  };
};

/** 启用结算方式 */
export const financeSettleTypeConfigBatchEnable = (params?: {
  ids: string;
}): YTRequest<BatchOperationResultVO> => {
  return {
    url: '/basic/finance/settle/type/config/batch/enable',
    data: params,
  };
};

/** 新增结算方式 */
export const financeSettleTypeConfigCreate = (
  params?: AddOrEditFinanceSettleTypeParams,
) =>
  net.fetch<boolean>({
    url: '/basic/finance/settle/type/config/create',
    data: params,
  });

/** 编辑结算方式 */
export const financeSettleTypeConfigUpdate = (
  params?: AddOrEditFinanceSettleTypeParams,
) =>
  net.fetch<boolean>({
    url: '/basic/finance/settle/type/config/update',
    data: params,
  });

/** 账户管理列表 */
export const financeSettleAccountPageQuery = (
  params?: FinanceSettleAccountPageQueryParams,
): YTRequest<FinanceSettleAccountDTO[]> => {
  return {
    url: '/basic/finance/settle/account/page/query',
    data: params,
  };
};

/** 账户管理列表，数据合计字段 */
export const financeSettleAccountTotalData = (
  data?: FinanceSettleAccountPageQueryParams,
): YTRequest<string> => {
  return {
    url: '/basic/finance/settle/account/total/data',
    data,
  };
};

/** 设置默认账户 */
export const basicFinanceSettleAccountSettingDefaultAccount = (params: {
  id: string;
}): YTRequest<boolean> => {
  return {
    url: '/basic/finance/settle/account/setting/default/account',
    data: params,
  };
};

/** 新增账户 */
export const financeSettleAccountCreate = (
  params?: AddOrEditSettleAccountParams,
) =>
  net.fetch<boolean>({
    url: '/basic/finance/settle/account/create',
    data: params,
  });

/** 编辑账户 */
export const financeSettleAccountUpdate = (
  params?: AddOrEditSettleAccountParams,
) =>
  net.fetch<boolean>({
    url: '/basic/finance/settle/account/update',
    data: params,
  });

/** 删除账户(单条) */
export const financeSettleAccountDelete = (params?: { id: number | string }) =>
  net.fetch<boolean>({
    url: '/basic/finance/settle/account/delete',
    data: params,
  });

/** 删除账户(批量) */
export const financeSettleAccountBatchDelete = (params?: {
  ids: string;
}): YTRequest<BatchOperationResultVO> => {
  return {
    url: '/basic/finance/settle/account/batch/delete',
    data: params,
  };
};

/** 禁用账户 */
export const financeSettleAccountBatchDisable = (params?: {
  ids: string;
}): YTRequest<BatchOperationResultVO> => {
  return {
    url: '/basic/finance/settle/account/batch/disable',
    data: params,
  };
};

/** 启用账户 */
export const financeSettleAccountBatchEnable = (params?: {
  ids: string;
}): YTRequest<BatchOperationResultVO> => {
  return {
    url: '/basic/finance/settle/account/batch/enable',
    data: params,
  };
};

/** 账户类型 */
export const financeSettleAccountTypes = (params: {
  searchKey?: string;
}): YTRequest<FinanceSettleOptionDTO[]> => {
  return {
    url: '/basic/finance/settle/account/types',
    data: params,
  };
};

/** 结算方式 */
export const financeSettleTypeConfigSelectInput = (params: {
  searchKey?: string;
}): YTRequest<FinanceSettleOptionDTO[]> => {
  return {
    url: '/basic/finance/settle/type/config/select/input',
    data: params,
  };
};

/** 付款账户下拉框数据源 */
export const financeSettleAccountSelectInput = (params?: {
  searchKey?: string;
}): YTRequest<FinanceSettleAccountOptionDTO[]> => {
  return {
    url: '/basic/finance/settle/account/search/input',
    data: params,
  };
};

/** 付款账户下拉框数据源V2 */
export const financeSettleAccountSelectInputV2 = (params?: {
  searchKey?: string;
}): YTRequest<FinanceSettleAccountOptionDTO[]> => {
  return {
    url: '/basic/finance/settle/account/search/input/v2',
    data: params,
  };
};

/** 收款明细账号编码下拉 */
export const financeSettleAccountCodeSearchInput = (params: {
  searchKey?: string;
}): YTRequest<FinanceSettleAccountOptionDTO[]> => {
  return {
    url: '/basic/finance/settle/account/code/search/input',
    data: params,
  };
};

/** 付款账户获取默认结算方式 */
export const financeSettleAccountGetAccountSettleType = (
  accountId: string | number,
): YTRequest<{
  settleConfigName?: string;
  settleTypeConfigId?: string | number;
  settleAccountNo?: string;
}> => {
  return {
    method: 'GET',
    url: `/basic/finance/settle/account/get/account/settle/type/${accountId}`,
  };
};

//获取明细账本列表接口
export const basicFinanceSettleAccountJourPageQueryUrl =
  '/basic/finance/settle/account/jour/page/query';

// 获取此前余额
export const basicFinanceSettleAccountJourPreviousAmount = (params: {
  accountId?: string | number;
  billDateTimeStart?: string;
  billDateTimeEnd?: string;
}): YTRequest<string> => {
  return {
    url: '/basic/finance/settle/account/jour/previous/amount',
    data: params,
  };
};

/** 获取选择商户的账户数据 */
export const basicFinanceSettleAccountSynergySearchInput = (params: {
  merchantType?: MerchantType;
  merchantBaseInfoId?: string | number;
  searchKey?: string;
}): YTRequest<any> => {
  return {
    url: '/basic/finance/settle/account/synergy/search/input',
    data: params,
  };
};

/** 获取默认账户 */
export const basicFinanceSettleAccountQueryDefaultAccount = (): YTRequest<{
  id: string;
  /** 账户名称 */
  settleAccountName?: string;
}> => {
  return {
    url: '/basic/finance/settle/account/query/default/account',
  };
};
