import type { YTRequest } from '@slt/net';
import type {
  AfterSalesAgencyData,
  CommonFunctionsListDTO,
  CustomerCooperationData,
  OrderAgencyData,
  TodayOrderDataResponse,
} from './erpIndex.interface';
import type { CommonRecord } from 'packages/base-utils/src';

// erp首页获取常用功能列表
export const commonFunctionsList = (): YTRequest<CommonFunctionsListDTO[]> => {
  return {
    url: '/iac/index/common/functions/query/list',
    data: {},
    method: 'GET',
  };
};
export const commonFunctionsAddOrEdit = (
  data: CommonRecord,
): YTRequest<any> => {
  return {
    url: '/iac/index/common/functions/update',
    data,
  };
};

export const erpHomePageOrderData = (): YTRequest<TodayOrderDataResponse> => {
  return {
    url: '/oms/index/summary/order/today/real/data/summary',
    data: {},
    method: 'GET',
  };
};

export const erpHomePageTodayRepresentativeData = (): YTRequest<any> => {
  return {
    url: '/oms/index/summary/today/tasks',
    data: {},
    method: 'GET',
  };
};

export const erpHomePageCustomerCooperationData =
  (): YTRequest<CustomerCooperationData> => {
    return {
      url: '/basic/index/summary/get/customer/cooperation/pending/approval/data',
      data: {},
      method: 'GET',
    };
  };

// ERP-订单待办-实时查
export const erpHomePageOrderAgency = (): YTRequest<OrderAgencyData> => {
  return {
    url: '/oms/index/summary/sale/order/tasks',
    data: {},
    method: 'GET',
  };
};

// ERP-售后待办-实时查
export const erpHomePageAfterSalesAgency =
  (): YTRequest<AfterSalesAgencyData> => {
    return {
      url: '/oms/index/summary/after/order/tasks',
      data: {},
      method: 'GET',
    };
  };
