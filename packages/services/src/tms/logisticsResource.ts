import type { YTRequest } from '@slt/net';
import { net } from '@slt/net';
import type {
  AddLogisticsResourcesParams,
  BatchEnableLogisticsResourcesParams,
  EditCodeParams,
  AddCodeParams,
  LogisticsResourceItemDTO,
  AddProductTypeParams,
  LogisticsInfo,
  LogisticsResourcesSelectInputByChannelParams,
  QueryStandardTemplateSelectListParams,
  LogisticsResourcesSelectInputByChannelDTO,
} from './logisticsResource.interface';
import type {
  BatchOperationResultVO,
  CommonTableResultVO,
} from '../common.types';

/**物流资源列表 */
export const logisticsResourcesListApi = '/tms/logistics/resources/list/page';

/**物流资源列表 */
export const tmsQueryLogisticsResourcesList = (data: {
  page: number;
  pageSize: number;
  enable: number;
}) =>
  net.fetch({
    url: logisticsResourcesListApi,
    data,
  });

export const tmsLogisticsResourceListPage = (data: {
  page: number;
  pageSize: number;
  enable: number;
}): YTRequest<CommonTableResultVO<LogisticsResourceItemDTO>> => {
  return {
    url: logisticsResourcesListApi,
    data,
  };
};

/**新增物流资源 */
export const tmsAddLogisticsResources = (data: AddLogisticsResourcesParams) =>
  net.fetch({
    url: '/tms/logistics/resources/save',
    data,
  });

/**编辑物流资源 */
export const tmsEditLogisticsResources = (data: AddLogisticsResourcesParams) =>
  net.fetch({
    url: '/tms/logistics/resources/update',
    data,
  });

/**查询物流资源 */
export const tmsQueryLogisticsResources = (id: string) =>
  net.fetch<LogisticsResourceItemDTO>({
    url: '/tms/logistics/resources/get',
    data: { id },
  });

/**单个启用、禁用 */
export const tmsOnEnableLogisticsResources = (
  data: BatchEnableLogisticsResourcesParams,
) =>
  net.fetch({
    url: '/tms/logistics/resources/simple/update',
    data,
  });

/**批量启用、禁用 */
export const tmsBatchEnableLogisticsResources = (
  data: BatchEnableLogisticsResourcesParams,
): YTRequest<BatchOperationResultVO> => {
  return {
    url: '/tms/logistics/resources/batch/update/enable',
    data,
  };
};

/**获取面单渠道信息 */
export const tmsQueryWayBillInfo = (id: string) =>
  net.fetch<LogisticsInfo>({
    url: '/tms/logistics/resources/get/waybill',
    data: { id },
  });

/**===============平台发货代码 */
/**平台发货代码列表 */
export const tmsQueryPlatformShippingCodeList = (
  logisticsResourcesId: string,
) =>
  net.fetch({
    url: '/tms/platform/shipping/code/list/all',
    data: { logisticsResourcesId },
  });

/**新增平台发货代码 */
export const tmsAddPlatformShippingCode = (data: AddCodeParams) =>
  net.fetch({
    url: '/tms/platform/shipping/code/save',
    data,
  });

/**编辑平台发货代码 */
export const tmsEditPlatformShippingCode = (data: EditCodeParams) =>
  net.fetch({
    url: '/tms/platform/shipping/code/simple/update',
    data,
  });

/**=============电子面单代码 */
/**电子面单代码列表 */
export const tmsQueryWaybillCodeList = (logisticsResourcesId: string) =>
  net.fetch({
    url: '/tms/waybill/code/list/all',
    data: { logisticsResourcesId },
  });

/**新增面单发货代码 */
export const tmsAddWaybillCode = (data: AddCodeParams) =>
  net.fetch({
    url: '/tms/waybill/code/save',
    data,
  });

/**编辑面单发货代码 */
export const tmsEditWaybillCode = (data: EditCodeParams) =>
  net.fetch({
    url: '/tms/waybill/code/simple/update',
    data,
  });

/**面单渠道枚举 */
export const tmsQueryWayBillChannelList = () =>
  net.fetch({
    url: '/tms/common/way/bill/channel/select/input',
  });

/**==============产品类型 */
/**产品类型列表 */
export const tmsQueryProductTypeList = (waybillCodeId: string) =>
  net.fetch({
    url: '/tms/product/type/list/all',
    data: { waybillCodeId },
  });

/**新增产品类型 */
export const tmsAddProductType = (data: AddProductTypeParams) =>
  net.fetch({
    url: '/tms/product/type/save',
    data,
  });

/**编辑产品类型 */
export const tmsEditProductType = (data: AddProductTypeParams) =>
  net.fetch({
    url: '/tms/product/type/update',
    data,
  });

/**启用产品类型 */
export const tmsOnEnableProductType = (data: { id: string; enable: number }) =>
  net.fetch({
    url: '/tms/product/type/simple/update',
    data,
  });

/**打印标准模板下拉数据源 */
export const tmsStandardTemplateSelectList = (
  data: QueryStandardTemplateSelectListParams,
) => {
  return {
    url: '/tms/logistics/standard/template/select/input',
    data,
  };
};

/**面单渠道、产品类型 */
export const tmsQueryWayBillList = (logisticsCode?: string): YTRequest<any> => {
  return {
    url: '/tms/logistics/resources/get/waybill',
    data: { logisticsCode },
  };
};

/**通过面单渠道获取物流资源 */
export const tmsLogisticsResourcesSelectInputByChannel = (
  data?: LogisticsResourcesSelectInputByChannelParams,
): YTRequest<LogisticsResourcesSelectInputByChannelDTO[]> => {
  return {
    url: '/tms/logistics/resources/select/input/by/channel',
    data,
  };
};
