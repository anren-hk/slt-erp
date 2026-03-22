import type { YTRequest } from '@slt/net';
import type {
  BasicWarehousePageListParams,
  BasicWarehouseSaveOrUpdateParams,
  GetWarehouseInfoByIdDTO,
  ResponseBasicWarehousePageList,
  WarehouseItemDTO,
  WarehouseMailingInfoVO,
  WarehouseSelectInputDTO,
  WarehouseSelectInputMoreDTO,
} from './warehouse.interface';
import type { IOption } from '@slt/base-ui';
import type { BatchOperationResultVO } from '../common.types';

/** 获取仓库列表 */
export const basicWarehousePageList = (
  params?: BasicWarehousePageListParams,
): YTRequest<ResponseBasicWarehousePageList> => {
  return {
    url: '/basic/warehouse/page/warehouse',
    data: params,
  };
};

/** 新增/更新 仓库 */
export const basicWarehouseSaveOrUpdate = (
  params: BasicWarehouseSaveOrUpdateParams,
): YTRequest<string> => {
  return {
    url: '/basic/warehouse/save/or/update',
    data: params,
  };
};

/** 根据 id 获取 仓库 */
export const basicWarehouseGetWarehouseById = (
  id: string,
): YTRequest<GetWarehouseInfoByIdDTO> => {
  return {
    url: '/basic/warehouse/get/warehouse/by/id',
    data: {
      id,
    },
  };
};

/** 批量/单个启用 仓库 */
export const basicWarehouseBatchEnable = (params: {
  ids: string;
}): YTRequest<BatchOperationResultVO> => {
  return {
    url: '/basic/warehouse/batch/enable',
    data: params,
  };
};

/** 批量/单个禁用 仓库 */
export const basicWarehouseBatchDisable = (params: {
  ids: string;
}): YTRequest<BatchOperationResultVO> => {
  return {
    url: '/basic/warehouse/batch/disable',
    data: params,
  };
};

/** 批量/单个删除 仓库 */
export const basicWarehouseBatchDelete = (params: {
  ids: string;
}): YTRequest<BatchOperationResultVO> => {
  return {
    url: '/basic/warehouse/batch/delete',
    data: params,
  };
};

/** 仓库-下拉框数据源 */
export const basicWarehouseSelectList = (data: {
  page?: number;
  pageSize?: number;
  warehouseName?: string;
  /** 数据权限控制标识 */
  permission?: boolean;
}): YTRequest<WarehouseItemDTO[]> => {
  const { permission = true, ...params } = data ?? {};
  return {
    url: `/basic/warehouse/list${permission ? '/permission' : ''}`,
    data: params,
  };
};

/** 仓库-下拉框数据源 */
export const basicWarehouseSelectInputMore = (data?: {
  warehouseName?: string;
  /** 数据权限控制标识 */
  permission?: boolean;
  warehouseTypeList?: number[];
}): YTRequest<{
  tableList?: (IOption & WarehouseSelectInputMoreDTO)[];
}> => {
  const { permission = true, ...params } = data ?? {};
  return {
    url: `/basic/warehouse/select/input/more${permission ? '/permission' : ''}`,
    data: params,
  };
};

/** 仓库-下拉框数据源 select 使用 */
export const basicWarehouseSelectInput = (data: {
  searchKey?: string;
  /** 数据权限控制标识 */
  permission?: boolean;
}): YTRequest<WarehouseSelectInputDTO[]> => {
  const { permission = true, ...params } = data;
  return {
    url: `/basic/warehouse/select/input${permission ? '/permission' : ''}`,
    data: params,
  };
};

/** 获取店铺仓库信息 */
export const basicWarehouseGetShopWarehouse = (
  shopId: string,
): YTRequest<{
  id: string;
  warehouseName: string;
}> => {
  return {
    method: 'GET',
    url: `/basic/warehouse/get/shop/warehouse/${shopId}`,
  };
};

/**通过仓库id查询收件人信息 */
export const basicWarehouseQueryWarehouseLogisticsInfo = (data: {
  /** 仓库id */
  id?: string | number;
  /** 1、寄件信息 2、收件人信息 */
  type?: number;
}): YTRequest<WarehouseMailingInfoVO> => {
  return {
    url: `/basic/warehouse/query/warehouse/logistics/info`,
    data,
  };
};

/**查询仓库是否是云仓仓库 true表示云仓 */
export const basicWarehouseIsQimenOwnerWarehouse = (data: {
  id: string;
}): YTRequest<boolean> => {
  return {
    url: '/basic/warehouse/is/qimen/owner/warehouse',
    data,
  };
};

/**批量修改仓库分类 */
export const basicWarehouseBatchModifyCategory = (data: {
  categoryId: string;
  ids: string[];
}): YTRequest<boolean> => {
  return {
    url: '/basic/warehouse/batch/modify/category',
    data,
  };
};
