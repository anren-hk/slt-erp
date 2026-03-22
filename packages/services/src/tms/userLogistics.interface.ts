import type { CommonRecord } from '@slt/base-utils';

export type UserLogisticsDTO = {
  id: string;
  gmtCreate: string;
  gmtModified: string;
  createUserId: number;
  createUserName: string;
  modifiedUserId: number;
  modifiedUserName: string;
  tenantId: number;
  logisticsNo: string;
  logisticsName: string;
  payType: number;
  keyWords: string;
  logisticsResourceNo: string;
  logisticsResourceName: string;
  logisticsResourceLogoUrl: string;
};

export type AddUserLogisticsParams = {
  /**
   * 快递匹配关键字，多个关键词以英文逗号分隔
   */
  keyWords?: string;
  /**
   * 自定义物流名称
   */
  logisticsName: string;
  /**
   * 物流资源公司图标
   */
  logisticsResourceLogoUrl: string;
  /**
   * 物流资源公司名称
   */
  logisticsResourceName: string;
  /**
   * 物流资源公司编码
   */
  logisticsResourceNo: string;
  /**
   * 支付类型 0-月结 1-现结 2-到付
   */
  payType: number;
};

export type AddUserLogisticsWaybillProps = {
  /**
   * 产品类型id
   */
  baseProductTypeId?: number;
  /**
   * 面单渠道图标
   */
  channelLogo: string;
  /**
   * 面单渠道名称
   */
  channelName: string;
  /**
   * 面单渠道编码
   */
  channelNo: string;
  /**
   * 启用状态，true-启用 false-禁用
   */
  enable: boolean;
  /**
   * 是否脱敏打印，true-是  false-否
   */
  isDesensitizingPrinting: boolean;
  /**
   * 网点配置列表
   */
  netSiteList: NetSiteList[];
  /**
   * 网点配置类型 网点配置类型 1-按仓库 2-按店铺
   */
  netSiteType: number;
  /**
   * 寄件人来源 ，1-店铺联系人 2-仓库联系人 3-分销联系人 4-网点联系人
   */
  senderSource: number;
  /**
   * 标准模板id
   */
  standardTemplateId: number;
  /**
   * 自定义模板id
   */
  userDefinedTemplateId: number;
  /**
   * 用户物流id
   */
  userLogisticsId: number;
};

export type NetSiteList = {
  /**
   * 授权店铺ID
   */
  authorizationShopId: number;
  /**
   * 网点名称
   */
  netSiteName: string;
  /**
   * 网点编码
   */
  netSiteNo: string;
  /**
   * 网点配置类型，0-按仓库 1-按店铺
   */
  netSiteType: number;
  /**
   * 店铺信息
   */
  shopList: ShopList[];
  /**
   * 用户电子面单id
   */
  userLogisticsWaybillId: number;
  /**
   * 仓库信息
   */
  warehouseList: WarehouseList[];
};

export type ShopList = {
  /**
   * 店铺ID
   */
  shopId: string;
  /**
   * 店铺名称
   */
  shopName: string;
};

export type WarehouseList = {
  /**
   * 仓库ID
   */
  warehouseId: number;
  /**
   * 仓库名称
   */
  warehouseName: string;
};

export type QueryNetSiteListParams = {
  /**
   * 面单渠道编码
   */
  channelNo: string;
  /**
   * 授权店铺ID
   */
  shopId: string;
  /**
   * 用户物流ID
   */
  userLogisticsId: string;
};

export interface LogisticsWaybillDetailInfo {
  id: string;
  enable: boolean;
  userLogisticsId: string;
  channelNo: string;
  channelLogo: string;
  channelName: string;
  baseProductTypeId: string;
  baseProductTypeName: string;
  netSiteType: number;
  standardTemplateId: string;
  standardTemplateName: string;
  userDefinedTemplateId: string;
  senderSource: number;
  isDesensitizingPrinting: boolean;
  waybillNetSiteList: WaybillNetSiteDTO[];
}

export interface WaybillNetSiteDTO {
  authorizationShopId: string;
  authorizationShopName: string;
  netSiteNo: string;
  netSiteName: string;
  addressMd5: string;
  warehouseList?: Array<{
    warehouseId: string;
    warehouseName: string;
  }>;
  shopList?: Array<{
    shopId: string;
    shopName: string;
  }>;
  platSender: CommonRecord;
  netSiteInfo?: string;
}

/**网点数据源 */
export interface NetSiteDTO {
  /**
   * 月卡
   */
  monthlyCard?: string;
  /**
   * 网点code
   */
  netSiteCode?: string;
  /**
   * 网点名称
   */
  netSiteName?: string;
  platSender?: PlatSender;
  /**
   * 剩余单量，-1：余额不限制
   */
  residue?: number;
  /**
   网点类型 1是直营，2是加盟
 */
  logisticsType: number;

  /**月结卡号 */
  customerCode?: string;
  addressMd5?: string;
  /**是否限制单量 */
  residueLimit: boolean;
  netSiteInfo?: string;
}

export interface PlatSender {
  /**
   * 区
   */
  area: string;
  /**
   * 市
   */
  city: string;
  /**
   * 详细地址
   */
  detailAddress: string;
  /**
   * 手机号码
   */
  mobile: string;
  /**
   * 姓名
   */
  name: string;
  /**
   * 电话号码
   */
  phone: string;
  /**
   * 地址前缀
   */
  prefix: string;
  /**
   * 省
   */
  province: string;
  /**
   * 乡村街道
   */
  town: string;
}

export type QueryDefinedTemplateSelectListParams = {
  currentPage?: number;
  pageSize?: number;
  searchKey?: string;
  /**面单代码 */
  waybillChannelCode?: string;
};

export interface UserLogisticsSelectListDTO {
  key: string;
  value: string;
}


