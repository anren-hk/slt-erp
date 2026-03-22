export type DistributionPriceEnum = {
  /**
   * 计算方式枚举
   * 1-加法 2-减法 3-乘法 4-除法
   */
  calculate?: MaterialEnumVO[];
  /**
   * 供应商设置分销价格所选参数类型枚举
   * 1-1级分销价 2-2级分销价 3-3级分销价 4-4级分销价 5-5级分销价
   */
  level?: MaterialEnumVO[];
  /**
   * 供应商设置分销价格所选参数类型枚举
   * 1- 基础分销价 2-零售价 3-成本价 4-最低销售价 5-固定值
   */
  priceType?: MaterialEnumVO[];
  /**
   * 计算方式枚举
   * 1-加法 2-减法
   */
  addOrSubCalculate?: MaterialEnumVO[];
};

/**
 * MaterialEnumVO
 */
export type MaterialEnumVO = {
  label: string;
  value: number;
};

/**
 * 新增分销价等级实体List
 *
 * DistributionPriceLevelConfigInsert
 */
export type PriceLevelConfigListParams = {
  priceLevelConfigList?: PriceLevelConfigItem[];
};

export type PriceLevelConfigItem = {
  /**
   * 第一个计算公式计算方式类型(1-加法 2-减法 3-乘法 4-除法)
   * 默认3-乘法
   */
  firstCalculateType?: number;
  /**
   * 主键
   */
  id?: number;
  /**
   * 等级 1-1级 2-2级 3-3级 4-4级 5-5级
   */
  level?: number;
  /**
   * 供应商id
   */
  merchantId?: number;
  /**
   * 百分比
   */
  percentValue?: number;
  /**
   * 参加计算的价格字段类型（1- 基础分销价 2-零售价 3-成本价 4-最低销售价 5-固定值）
   */
  priceType?: number;
  /**
   * 第二个计算公式计算类型(1-加法 2-减法 3-乘法 4-除法)
   */
  secondCalculateType?: number;
  /**
   * 第二个计算公式的值
   */
  secondCalculateValue?: number;
};

/**新增特殊价 */
export type AddSpecialPriceParams = {
  /**
   * 特殊价商品是否自动加入到客户
   */
  autoDistribution?: boolean;
  /**
   * 添加的商品和商品明细以及对应的特殊价格和特殊折扣对象集合
   */
  detailRequests?: DistributionPriceConfigDetailRequest[];
  /**
   * 客户id
   */
  distributionIds?: number[];
};

export type DistributionPriceConfigDetailRequest = {
  /**
   * 客户id
   */
  distributionId?: number;
  goodsId?: number;
  id?: number;
  skuId?: number;
  /**
   * 特殊折扣(和特殊价格使用场景不一样)
   */
  specialDiscount?: number;
  specialPrice?: number;
};

/**批量修改价格 */
export type BatchEditSpecialPriceParams = {
  /**
   * 计算公式实体
   */
  calculationRequest?: CalculationRequest;
  discountPrice?: number;
  /**
   * 分销价ID
   */
  idList?: number[];
  specialPrice?: number;
  /**
   * 修改类型：1-直接修改，2-公式修改
   */
  updateType?: number;
  /**
   * 是否覆盖折扣
   * 没填折扣时 单行修改要覆盖 = true ，批量修改不覆盖=false
   */
  coverDiscount: boolean;
};

/**
 * 计算公式实体
 *
 * CalculationRequest
 */
export type CalculationRequest = {
  /**
   * 第一个计算公式计算方式类型(1-加法 2-减法 3-乘法 4-除法)
   * 默认3-乘法
   */
  firstCalculateType?: number;
  /**
   * 百分比
   */
  percentValue?: number;
  /**
   * 参加计算的价格字段类型（1- 基础分销价 2-零售价 3-成本价 4-最低销售价 5-固定值）
   */
  priceType?: number;
  /**
   * 第二个计算公式计算类型(1-加法 2-减法 3-乘法 4-除法)
   */
  secondCalculateType?: number;
  /**
   * 第二个计算公式的值
   */
  secondCalculateValue?: number | null;
};

/** 批量添加商品名称前后缀，查询参数 */
export type BasicDistributionBatchModifyGoodsNameParams = {
  spuIdList: string[];
  /**
   * 修改类型
   * 1:前缀
   * 2:后缀
   */
  modifyType: number;
  modifyName: string;
};

/** 根据商品编码获取铺货资料信息，响应结果 */
export type DistributionSpuVO = {
  /**
   * 书名
   */
  booksName?: string;
  /**
   * 官方类目
   */
  categoryId?: number;
  /**
   * 官方类目名称
   */
  categoryName?: string;
  /**
   * 创建人ID
   */
  createUserId?: number;
  /**
   * 创建人名称
   */
  createUserName?: string;
  /**
   * 创建时间
   */
  gmtCreate?: string;
  /**
   * 更新时间
   */
  gmtModified?: string;
  /**
   * 商品编码
   */
  goodsId?: number;
  id?: number;
  /**
   * isbn
   */
  isbn?: string;
  /**
   * 宝贝上架链接
   */
  listingLink?: string;
  /**
   * 选品市场状态
   */
  marketStatus?: number;
  /**
   * 修改人id
   */
  modifiedUserId?: number;
  /**
   * 修改人名称
   */
  modifiedUserName?: string;
  /**
   * 定价
   */
  pricingPrice?: string;
  /**
   * 出版社名称
   */
  publisherName?: string;
  /**
   * 1 不允许删除
   */
  redistributionStatus?: number;
  /**
   * 关联素材包id
   */
  resourceId?: number;
  /**
   * 关联素材包名称
   */
  resourceName?: string;
  /**
   * 运费模版
   */
  shippingTemplateId?: number;
  /**
   * 运费模版名称
   */
  shippingTemplateName?: string;
  /**
   * 0 启用 1禁用
   */
  status?: number;
  /**
   * 供应商ID
   */
  supplierId?: number;
  /**
   * 供应商名称
   */
  supplierName?: string;
  /**
   * 1 供货 0未供货 2部分供货
   */
  supplierStatus?: number;
  /**
   * 同步基础分销价  0 否 1是
   */
  syncBasicDistributionPrice?: number;
  /**
   * 同步成本价  0 否 1是
   */
  syncCostPrice?: number;
  /**
   * 同步基础分销价
   */
  syncDistributionPrice?: number;
  /**
   * 同步商品名称 0 否 1是
   */
  syncItemName?: number;
  /**
   * 同步最低售价  0 否 1是
   */
  syncMinPrice?: number;
  /**
   * 同步规格名称  0 否 1是
   */
  syncSpecificationName?: number;
  /**
   * 同步标准售价  0 否 1是
   */
  syncStandPrice?: number;
  /**
   * 同步库存  0 否 1是
   */
  syncStock?: number;
  /**
   * 同步重量名称  0 否 1是
   */
  syncWeight?: number;
  /**
   * 租户表
   */
  tenantId?: number;
  tenantName?: string;
};

export type AddSpecialPriceResponse = {
  taskId?: string;
};

export type BasicSpecialPriceListDTO = {
  id: string;
  merchantId: string;
  distributionId: string;
  goodsId: string;
  skuId: string;
  specialPrice: string;
  specialDiscount: string;
  distributionNo: string;
  distributionName: string;
  picUrl: string;
  goodsNo: string;
  goodsName: string;
  skuNo: string;
  skuName: string;
  /**1:自有、2：分销 */
  distributionType: number;
  /**1:普通、2：组合 */
  type: number;
  /**是否为协同客户 */
  billSynergy: boolean;
};

export type DistributionPriceConfigSpecialAddDistributionResponse = {
  /**任务是否执行完成 */
  complete: boolean;
  /**总商品数 */
  total: number;
  /**同步成功商品数 */
  success: number;
  /**同步失败商品数 */
  fail: number;
  /**失败商品信息 */
  failList?: DistributionPriceConfigSpecialAddDistributionFailDTO[];
};

export type DistributionPriceConfigSpecialAddDistributionFailDTO = {
  /**
   * 商品类型 1 自有商品，2 分销商品
   */
  distributionType: number;
  /**
   * 加分销失败信息
   */
  failMsg: string;
  /**
   * 商品名称
   */
  goodsName: string;
  /**
   * 商品编码
   */
  goodsNo: string;
  /**
   * 商品id
   */
  id: number;
  /**
   * 1 普通商品、2 组合商品
   */
  type: number;
};
