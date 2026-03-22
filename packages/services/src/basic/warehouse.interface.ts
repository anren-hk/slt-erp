import type { WarehouseContactType } from 'packages/utils/src';
import type { CascadeNodeDTO } from '../tms/address.interface';
import type {
  WarehouseTypeEnum,
  CloudWarehouseEnum,
  OwnerWarehouseEnum,
} from '@slt/utils';

export interface BasicWarehousePageListParams {
  /**
   * 启用状态 0-禁用 1-启用
   */
  enable?: number;
  page?: number;
  pageSize?: number;
  /**
   * 快捷查询 支持名称、编码、简称、拼音码联合查询
   */
  query?: string;
  /**
   * 租户id  不需要传
   */
  tenantId?: string;
  [property: string]: any;
}

export interface BasicWarehouseSaveOrUpdateParams {
  /**
   * 联系人信息
   */
  contactInfoRequests?: WarehouseMailingInfoRequest[];
  /**
   * ID
   */
  id?: string;
  /**
   * 备注
   */
  remark?: string;
  /**
   * 拼音码
   */
  spellCode?: string;
  /**
   * 仓库名称
   */
  warehouseName: string;
  /**
   * 仓库编码
   */
  warehouseNo: string;
  /**
   * 仓库简称
   */
  warehouseShortName?: string;
  /** 是否默认 */
  preset?: boolean;
  /**仓库分类id */
  categoryId?: string;
}

/**
 *
 * cn.yt.slt.basic.provider.controller.warehouse.request.WarehouseAddOrUpdateRequest.WarehouseMailingInfoRequest
 *
 * WarehouseMailingInfoRequest
 */
export interface WarehouseMailingInfoRequest {
  /**
   * 省市区街道id
   */
  addressId?: string;
  /**
   * 联系人姓名
   */
  contactName?: string;
  /**
   * 详细地址
   */
  detailAddress?: string;
  /**
   * ID
   */
  id?: string;
  /**
   * 联系电话
   */
  mobile?: string;
  /**
   * 是否默认
   */
  preset?: boolean;
  /**
   * 类型 1-仓库寄件人信息 2-仓库收件人信息
   */
  type?: number;
}

export type WarehouseItemDTO = {
  warehouseName: string;
  id: string;
};

/** 仓库列表返回数据，table字段 */
export type ResponseBasicWarehousePageList = {
  id: string;
  cloudWarehouseDockingId: string;
  warehouseName: string;
  warehouseNo: string;
  warehouseShortName: string;
  spellCode: string;
  remark: string;
  enable: boolean;
  preset: boolean;
  /** 是否关联云仓 */
  isCloudWarehouse: CloudWarehouseEnum;
  /** 是否关联货主 */
  isOwnerWarehouse: OwnerWarehouseEnum;
  ownerWarehouseDockingId: string;
  /** 是否开启一键多仓 */
  warehouseOwnerMulti: boolean;
  contactInfos: ContactInfos;
};

export type ContactInfos = {
  id: number;
  type: number;
  preset: boolean;
  warehouseId: number;
  contactName: string;
  mobile: string;
  addressId: number;
  detailAddress: string;
  cascadeNodeIdList: string[];
};

export interface WarehouseMailingInfoVO {
  /**
   * 四级地址ID
   */
  addressId?: number;
  /**
   * 末级地址名字
   */
  addressName?: string;
  /**
   * 级联选择器选中节点id列表
   */
  cascadeNodeIdList?: string[];
  /**
   * 级联选择器选中节点列表
   */
  cascadeNodeList?: CascadeNodeDTO[];
  /**
   * 联系人姓名
   */
  contactName?: string;
  /**
   * 详细地址
   */
  detailAddress?: string;
  /**
   * ID
   */
  id?: number;
  /**
   * 联系电话
   */
  mobile?: string;
  /**
   * 是否默认
   */
  preset?: boolean;
  traceId?: string;
  /**
   * 类型 1-仓库寄件人信息 2-仓库收件人信息
   */
  type?: number;
  /**
   * 仓库id
   */
  warehouseId?: number;
}

export interface WarehouseSelectInputMoreDTO {
  cloudWarehouseDockingId?: string;
  /** 仓库名称 */
  warehouseName?: string;
  /** 仓库编码 */
  warehouseNo?: string;
  /** 仓库类型 */
  warehouseType?: WarehouseTypeEnum;
  /** 仓库分类 */
  categoryName?: string;
  /** 仓库状态 */
  enable?: boolean;
}

export interface WarehouseSelectInputDTO {
  key: string;
  value: string;
}

export type WarehouseContactInfoDTO = {
  id: string;
  /** 是否默认 */
  preset?: boolean;
  /** 联系地址 */
  addressId?: string;
  /** 地址级联id */
  cascadeNodeIdList?: string[];
  /** 联系人 */
  contactName?: string;
  /** 详细地址 */
  detailAddress?: string;
  /** 联系方式 */
  mobile?: string;
  /** 收件/寄件 */
  type?: WarehouseContactType;
};

export type GetWarehouseInfoByIdDTO = {
  id: string;
  /** 是否默认 */
  preset?: boolean;
  /** 拼音码 */
  spellCode?: string;
  /** 仓库名称 */
  warehouseName?: string;
  /** 仓库编码 */
  warehouseNo?: string;
  /** 仓库简称 */
  warehouseShortName?: string;
  /** 收件/寄件信息 */
  contactInfos?: WarehouseContactInfoDTO[];
  /**仓库分类id */
  categoryId?: string;
  /**仓库分类名称 */
  categoryName?: string;
};
