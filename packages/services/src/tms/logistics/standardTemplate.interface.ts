export type LogisticsStandardTemplateListPageQueryParams = {
  /**
   * 渠道面单代码
   */
  waybillChannelCode: string;
  /**
   * 启用状态 0 未启用 1 启用
   */
  enable?: boolean;
  /**
   * 物流资源名称
   */
  logisticsResourceName?: string;
  /**
   * 平台物流模版名称
   */
  logisticsTemplateName?: string;
  /**
   * 模版类型
   */
  templateType?: number;
};

/**物流标准模板列表 */
export interface LogisticsStandardTemplateDTO {
  /**
   * 品牌名称
   */
  brandName?: string;
  /**
   * 自定义高度
   */
  customizeHeight?: number;
  /**
   * 自定义宽度
   */
  customizeWidth?: number;
  /**
   * 启用状态 0 未启用 1 启用
   */
  enable?: number;
  /**
   * 修改时间
   */
  gmtModified?: string;
  /**
   * 主键
   */
  id?: number;
  /**
   * 预览图片url
   */
  imageUrl?: string;
  /**
   * 平台物流模版名称
   */
  logisticsTemplateName?: string;
  /**
   * 模版URL
   */
  logisticsTemplateUrl?: string;
  /**
   * 修改人名称
   */
  modifiedUserName?: string;
  /**
   * 平台模版Id
   */
  platformTemplateId?: string;
  /**
   * 模版类型
   */
  templateType?: number;
  /**
   * 渠道面单代码
   */
  waybillChannelCode?: string;
  /**
   * 面单高度
   */
  waybillHeight?: number;
  /**
   * 面单宽度
   */
  waybillWidth?: number;
  [property: string]: any;
}

/**下载平台标准模板 */
export type LogisticsStandardTemplateDownloadParams = {
  /**
   * 面单渠道
   */
  channelNo?: string;
  /**
   * 授权店铺
   */
  shopId?: string;
};

/**批量更新标准模板 */
export type LogisticsStandardTemplateUpdateParams = {
  /**
   * 模版ID列表
   */
  templateIdList: string[];
  /**
   * 自定义高度
   */
  customizeHeight?: number;
  /**
   * 自定义宽度
   */
  customizeWidth?: number;
  /**
   * 启用状态 0 未启用 1 启用
   */
  enable?: boolean;
  /**
   * 预览图片url
   */
  imageUrl?: string;
  /**
   * 面单高度
   */
  waybillHeight?: number;
  /**
   * 面单宽度
   */
  waybillWidth?: number;
  /**模板类型 */
  templateType?: number;
};

export type ChannelPlatformSelectInputDTO = {
  /**渠道名称 */
  channelName: string;
  /**渠道代码 */
  channelCode: string;
  /**平台类型 */
  platformList: number[];
};

export type LogisticsStandardTemplateSelectInputParams = {
  /**面单代码 */
  waybillChannelCode: string;
  /**物流资源id */
  logisticsResourceId: string;
};

export type LogisticsStandardTemplateSelectInputDTO = {
  key: string;
  value: string;
  extra: string;
};
