export interface HubQimenRecordListByPageParams {
  /**
   * 业务类型
   */
  businessType?: number;
  /**
   * 云仓id
   */
  cloudWarehouseId?: number;
  /**
   * 配置id
   */
  configId?: number;
  /**
   * 配置类型 1-WMS; 2-OMS
   */
  configType?: number;
  /**
   * 原始单号
   */
  extOriginalId?: string;
  /**
   * 创建时间
   */
  gmtCreateEnd?: string;
  /**
   * 创建时间
   */
  gmtCreateStart?: string;
  /**
   * 处理时间
   */
  gmtHandleTimeEnd?: string;
  /**
   * 处理时间
   */
  gmtHandleTimeStart?: string;
  /**
   * 内部单号
   */
  innerNo?: string;
  /**
   * 接口名称
   */
  invokeMethod?: string;
  /**
   * 调用结果 1-成功 2-失败 3-已处理
   */
  invokeResult?: number;
  /**
   * 外部单号
   */
  outerNo?: string[];
  page?: number;
  pageSize?: number;
  /**
   * 系统仓库ID
   */
  warehouseId?: number;
  [property: string]: any;
}

export interface HubQimenRecordListResponse {
  list?: HubQimenRecordListDTO[];
  page?: number;
  pageSize?: number;
  total?: number;
  totalPage?: number;
  [property: string]: any;
}

export interface HubQimenRecordListDTO {
  /**
   * 业务类型
   */
  businessType?: number;
  /**
   * 云仓id
   */
  cloudWarehouseId?: number;
  /**
   * 配置id
   */
  configId?: number;
  /**
   * 配置名称
   */
  configName?: string;
  /**
   * 配置appKey
   */
  appKey?: string;
  /**
   * 配置类型 1-WMS; 2-OMS
   */
  configType?: number;
  /**
   * 原始单号
   */
  extOriginalIds?: string[];
  /**
   * 失败原因
   */
  failReason?: string;
  /**
   * 创建时间
   */
  gmtCreate?: string;
  /**
   * 处理时间
   */
  gmtHandleTime?: string;
  id?: number;
  /**
   * 内部单号
   */
  innerNo?: string;
  /**
   * 接口名称
   */
  invokeMethod?: string;
  /**
   * 请求报文
   */
  invokeRequest?: { [key: string]: any };
  /**
   * 返回报文
   */
  invokeResponse?: { [key: string]: any };
  /**
   * 调用结果 1-成功 2-失败 3-已处理
   */
  invokeResult?: number;
  /**
   * 处理人名称
   */
  modifiedUserName?: string;
  /**
   * 外部单号
   */
  outerNo?: string;
  /**
   * 货主编码
   */
  ownerNo?: string;
  /**
   * 系统仓库ID
   */
  warehouseId?: number;
  /**
   * 系统仓库名称
   */
  warehouseName?: string;
  /**
   * 仓库编码
   */
  warehouseNo?: string;
  [property: string]: any;
}

export type HubQimenConfigSaveParams = {
  /**warehouse_owner_multi-一仓多货主key  */
  confKey: string;
  confValue?: string;
  /**
   * 状态 0-禁用 1-启用
   */
  isEnable: number;
};

export interface HubQimenConfigQueryDTO {
  /**
   * 配置项键
   */
  confKey?: string;
  /**
   * 配置项值
   */
  confValue?: string;
  id?: number;
  /**
   * 状态 0-禁用 1-启用
   */
  isEnable?: number;
}
