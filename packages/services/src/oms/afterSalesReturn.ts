import { type YTRequest } from '@slt/net';

//新增物流
export const omsAfterSaleReturnRegistrationLogisticsAdd = (data: {
  logisticsName?: string;
}): YTRequest<{
  id?: string;
  logisticsName?: string;
}> => {
  return {
    url: '/oms/after/sale/return/registration/logistics/insert',
    data,
  };
};

//新增售后退货登记
export const omsAfterSaleReturnRegistrationAdd = (data: {
  returnLogisticsId?: string | number;
  returnLogisticsNo?: string | number;
  remark?: string;
}): YTRequest<any> => {
  return {
    url: '/oms/after/sale/return/registration/insert',
    data,
  };
};

export const omsAfterSaleReturnRegistrationLogisticsList = (data: {
  logisticsName?: string | number;
}): YTRequest<any> => {
  return {
    url: '/oms/after/sale/return/registration/logistics/list',
    data,
  };
};

//批量更新备注
export const omsAfterSaleReturnRegistrationBatchUpdateRemark = (data: {
  idList?: any[];
  remark?: string;
}): YTRequest<any> => {
  return {
    url: '/oms/after/sale/return/registration/batch/update/remark',
    data,
  };
};

//售后退货登记查询
export const omsAfterSaleReturnRegistrationListPage = (
  data: any,
): YTRequest<any> => {
  return {
    url: '/oms/after/sale/return/registration/list/page',
    data,
  };
};

//批量匹配售后订单
export const omsAfterSaleReturnRegistrationBatchMatch = (data: {
  ids?: string;
}): YTRequest<any> => {
  return {
    url: '/oms/after/sale/return/registration/batch/match',
    data,
  };
};

//批量删除
export const omsAfterSaleReturnRegistrationBatchDel = (data: {
  ids?: string;
}): YTRequest<any> => {
  return {
    url: '/oms/after/sale/return/registration/batch/delete',
    data,
  };
};
