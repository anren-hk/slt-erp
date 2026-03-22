import type { YTRequest } from '@slt/net';
import { net } from '@slt/net';
import type { BooleanNumber } from '@slt/utils';
import type {
  BatchOperationResultVO,
  CommonTableResultVO,
} from '../../common.types';
import type {
  BossCustomerManagePageParams,
  BossCustomerManagePageVO,
  CustomerManageCreateParams,
  CustomerManageDetailDTO,
  CustomerManageUpdateBusinessPersonParams,
  CustomerManageUpdateParams,
} from './manage.interface';

/** 客户管理-详情 */
export const customerManageGet = (params: { id: string }) =>
  net.fetch<CustomerManageDetailDTO>({
    url: '/iac/boss/custom/get',
    data: params,
  });

/** 客户管理-创建 */
export const customerManageCreate = (params: CustomerManageCreateParams) =>
  net.fetch<boolean>({
    url: '/iac/boss/custom/create',
    data: params,
  });

/** 客户管理-启用/停用 */
export const customerManageEnable = (params: {
  tenantIds: string;
  enable: BooleanNumber;
}): YTRequest<boolean> => {
  return {
    url: '/iac/boss/custom/enable',
    data: params,
  };
};

/** 客户管理-更新(单条数据编辑) */
export const customerManageUpdate = (params: CustomerManageUpdateParams) =>
  net.fetch<boolean>({
    url: '/iac/boss/custom/update',
    data: params,
  });

/** 客户管理-更新业务人员(批量更新) */
export const customerManageUpdateBusinessPerson = (
  params: CustomerManageUpdateBusinessPersonParams,
) =>
  net.fetch<BatchOperationResultVO>({
    url: '/iac/boss/custom/update/business/person',
    data: params,
  });

/** 客户管理 - 分页列表 */
export const bossCustomerManagePageUrl = '/iac/boss/custom/page';

/** 客户管理 - 分页列表 */
export const bossCustomerManagePage = (
  params: BossCustomerManagePageParams,
): YTRequest<CommonTableResultVO<BossCustomerManagePageVO>> => ({
  url: bossCustomerManagePageUrl,
  data: params,
});

/** 客户管理-设置测试账户 */
export const customerManageTestSet = (params: {
  ids: string;
}): YTRequest<boolean> => {
  return {
    url: '/iac/boss/custom/test/set',
    data: params,
  };
};

/** 客户管理-取消设置测试账户 */
export const customerManageTestCancel = (params: {
  ids: string;
}): YTRequest<boolean> => {
  return {
    url: '/iac/boss/custom/test/cancel',
    data: params,
  };
};

/** 客户管理-修改注册手机号 */
export const customerManageUpdateMobile = (params: {
  tenantId: string | number;
  mobile: string;
  smsCode: string;
}): YTRequest<boolean> => {
  return {
    url: '/iac/boss/custom/update/mobile',
    data: params,
  };
};
