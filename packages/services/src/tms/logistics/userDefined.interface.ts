export type LogisticsUserDefinedTemplatePageParams = {
  /**
   * 模版类型 1-物流打印模板 2-其他打印模板
   */
  templateType: number;
  /**
   * 面单渠道编码
   */
  channelNo?: string;
  /**
   * 模版名称
   */
  templateName?: string;
  /**
   * 模版编号
   */
  templateNo?: string;
};

export type LogisticsUserDefinedTemplatePageDTO = {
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
  enable: boolean;
  /**
   * 区域高度
   */
  height: number;
  id: string;
  /**
   * 是否默认
   */
  preset: boolean;
  /**
   * 打印机
   */
  printer: string;
  /**
   * 备注
   */
  remark: string;
  /**
   * 模版分类名称（其他打印模板使用）
   */
  templateClassifyName: string;
  /**
   * 模版分类编码（其他打印模板使用）
   */
  templateClassifyNo: string;
  /**
   * 模版分组名称（其他打印模板使用）
   */
  templateGroupName: string;
  /**
   * 模版分组编码（其他打印模板使用）
   */
  templateGroupNo: string;
  /**
   * 模版名称
   */
  templateName: string;
  /**
   * 模版编号
   */
  templateNo: string;
  /**
   * 模版类型 1-物流打印模板 2-其他打印模板
   */
  templateType: number;
  /**
   * 模板url
   */
  templateUrl: string;
  /**
   * 区域宽度
   */
  width: number;
  [property: string]: any;
};

export type LogisticsUserDefinedTemplateAddParams = {
  /**
   * 面单渠道编码
   */
  channelNo?: string;
  /**
   * 自定义区域json
   */
  customAreaInfo?: string;
  /**
   * 区域高度
   */
  height: number;
  /**
   * 是否默认
   */
  preset: boolean;
  /**
   * 打印机
   */
  printer?: string;
  /**
   * 备注
   */
  remark?: string;
  /**
   * 模版分类编码（其他打印模板使用）
   */
  templateClassifyNo?: string;
  /**
   * 模版分组编码（其他打印模板使用）
   */
  templateGroupNo?: string;
  /**
   * 模版名称
   */
  templateName: string;
  /**
   * 模版类型 1-物流打印模板 2-其他打印模板
   */
  templateType: number;
  /**
   * 区域宽度
   */
  width: number;
};

export type LogisticsUserDefinedTemplateUpdateParams = {
  id: string | number;
  templateName: string;
  printer: string;
  width: number;
  height: number;
  customAreaInfo?: string;
  xml?: string;
  [property: string]: any;
};

export type LogisticsUserDefinedTemplateEditorFieldMappingParams = {
  /**1-物流单 2-发货单 3-汇总单*/
  type: number;
};

export type LogisticsUserDefinedTemplateDetailDTO = {
  channelNo: string;
  templateName: string;
  printer: string;
  standardTemplateImageUrl: string;
  waybillWidth: number;
  waybillHeight: number;
  width: number;
  height: number;
  customAreaInfo: string;
  templateClassifyNo: string;
};

export type LogisticsUserDefinedTemplateGroupClassifyDTO = {
  title: string;
  key: string;
  children?: LogisticsUserDefinedTemplateGroupClassifyDTO[];
};

export type BasicFieldDTO = {
  label: string;
  value: string;
  /** 商品明细 */
  fieldList?: { label: string; value: string }[];
};

export type BasicTemplateFieldInfoItem = {
  title: string;
  fieldList: BasicFieldDTO[];
};

export type TemplateFieldInfoDTO = {
  /**基本信息 */
  basicInfo: BasicTemplateFieldInfoItem;
  /**店铺信息 */
  shopInfo: BasicTemplateFieldInfoItem;
  /**打印信息 */
  printInfo: BasicTemplateFieldInfoItem;
  /**商品明细信息 */
  goodsDetailInfo: BasicTemplateFieldInfoItem;
  /**商品自定义字段 */
  goodsCustomField: BasicTemplateFieldInfoItem;
};
