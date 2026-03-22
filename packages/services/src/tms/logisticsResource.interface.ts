import type { RawValue } from '@slt/utils';

export type AddLogisticsResourcesParams = {
  id?: string;
  logisticsName: string;
  logisticsCode: string;
  logisticsType: number;
  logisticsLogoUrl: string;
  enable: boolean;
};

export type BatchEnableLogisticsResourcesParams = {
  idList: RawValue[];
  enable: number;
};

export type AddCodeParams = {
  logisticsResourceId: number;
  platformTypeId?: string;
  platformName?: string;
  platformShippingCode?: string;
  waybillChannelName?: string;
  waybillChannelCode?: string;
  waybillCode?: string;
};

export type EditCodeParams = {
  id: number;
  platformShippingCode?: string;
  waybillChannelCode?: string;
};

export type LogisticsResourceItemDTO = {
  id: string;
  /**物流资源名称 */
  logisticsName: string;
  /**物流资源编码 */
  logisticsCode: string;
  /**物流logo */
  logisticsLogoUrl: string;
  /**物流类型 */
  logisticsType: number;
  enable: number;
  gmtCreate: string;
  gmtModified: string;
  /**更新人 */
  modifiedUserName: string;
};

export type CodeItemDTO = {
  id: string;
  /**平台类型 */
  platformName: string;
  /**发货代码 */
  platformShippingCode: string;
  gmtModified: string;
  /**面单渠道 */
  waybillChannelName: string;
  /**面单代码 */
  waybillCode: string;
};

export type AddProductTypeParams = {
  logisticsResourcesId?: string;
  waybillCodeId?: string;
  id?: string;
  productName: string;
  productCode: string;
};

export type ProductTypeItemDTO = {
  id: string;
  /**产品类型名称 */
  productName: string;
  /**产品类型代码 */
  productCode: string;
  enable: number;
  gmtModified: string;
};

export type LogisticsInfo = {
  /**物流名称 */
  logisticsName: string;
  /**物流编码 */
  logisticsCode: string;
  /**物流logo */
  logisticsLogoUrl: string;
  waybillCodeVOList: WaybillCodeVO[];
};

export type WaybillCodeVO = {
  id: string | null;
  /**面单渠道code */
  waybillChannelCode: string;
  /**面单渠道名称 */
  waybillChannelName: string;
  /**面单渠道logo */
  waybillChannelLogoUrl: string;
  waybillCode: string | null;
  gmtModified: string | null;
  productTypeVOList: ProductTypeVO[] | null;
  /**平台类型 */
  platformTypeList?: number[];
};

export type ProductTypeVO = {
  id: string;
  /**产品类型code */
  productCode: string;
  /**产品类型名称 */
  productName: string;
  enable: number | null;
  gmtModified: string | null;
};

export type LogisticsResourcesSelectInputByChannelParams = {
  /**面单渠道代码 */
  searchKey?: string;
};

export type QueryStandardTemplateSelectListParams = {
  currentPage?: number;
  pageSize?: number;
  logisticsTemplateName?: string;
  /**面单代码 */
  waybillChannelCode?: string;
  /**物流资源编码 */
  logisticsResourceNo?: string;
};

export type LogisticsResourcesSelectInputByChannelDTO = {
  key: string;
  value: string;
  extra: string;
};
