import type { FormInstance, FormProps, IOption } from '@slt/base-ui';
import type { RegionTreeOption } from '@slt/biz-ui';
export type StrategyFormCommonProps = {
  /** 新增策略页/编辑策略页 */
  type: 'add' | 'edit';
  /** 编辑回显id */
  echoId?: string;
};

/** 订单赠品策略-赠送方案-阶梯赠品 */
export type OrderFreeGiftStairListDTO = {
  id?: string;
  skuId?: string;
  /** 唯一标识，用来判断当前赠品是否已经保存过 */
  key?: string;
  /** 上一次保存时是否限制赠品数量 */
  limit?: boolean;
  /** 图片 */
  imgUrl?: string;
  /** 规格编码 */
  goodsSkuNo?: string;
  /** 规格 */
  goodsSkuName?: string;
  /** 单次赠送数量 */
  once?: number | string;
  /** 赠品总数量 */
  total?: number | string;
  /** 剩余可赠送数量 */
  remain?: number | string;
};

/** 订单赠品策略-赠送方案-阶梯FormListDTO */
export type OrderFreeGiftStairDTO = {
  /** 满赠值(数量/金额) */
  fullNumber?: number | string;
  /** 限制赠品数量 */
  totalLimitation: boolean;
  /** 赠品列表 */
  giftData?: OrderFreeGiftStairListDTO[];
};

export type InputSelectCodeValueDTO = {
  /** (商品/规格)编码 */
  code: string;
  /** (商品/规格)id */
  key?: string;
};

/** 策略-选择标签(商品标签、订单标签、异常) */
export type InputSelectTagValueDTO = {
  value: string;
  label?: string;
};

export type StrategyInput = number | string;

/** 订单策略-选择编码-表单字段 */
export type StrategySelectCodesFormValues = {
  /** 包含商品编码 */
  spuIncludeList?: InputSelectCodeValueDTO[];
  /** 包含规格编码/指定规格编码 */
  skuIncludeList?: InputSelectCodeValueDTO[];
  /** 排除规格编码 */
  skuExcludeList?: InputSelectCodeValueDTO[];
};

/** 订单策略-选择标签/异常-表单字段 */
export type StrategySelectTagsFormValues = {
  /** 排除商品标签 */
  spuTagExcludeList?: InputSelectTagValueDTO[];
  /** 包含商品标签 */
  spuTagIncludeList?: InputSelectTagValueDTO[];
};

export type OrderStrategyFormValues = {
  id?: string;
  /** 策略名称 */
  strategyName?: string;
  /** 策略编号 */
  strategyNo?: string;
  /** 是否启用/订单智能合并(合并规则) */
  enable?: boolean;
  /** 优先级 */
  strategyOrder?: number | string;
  /** 策略类型 */
  strategyType?: number;
  /** 生效时间 */
  validateTime?: {
    startEffectiveTime?: string;
    endEffectiveTime?: string;
    permanentValidity?: boolean;
  };
  /** 订单重量 */
  weight?: {
    minWeight?: StrategyInput;
    maxWeight?: StrategyInput;
  };
  /** 商品件数 */
  goodsNumbers?: {
    minGoodsNumbers?: StrategyInput;
    maxGoodsNumbers?: StrategyInput;
  };
  /** 商家实收 */
  sellerRealIncome?: {
    minSellerRealIncome?: StrategyInput;
    maxSellerRealIncome?: StrategyInput;
  };
  /** 商品总数 */
  goodsTotal?: {
    minGoodsTotal?: StrategyInput;
    maxGoodsTotal?: StrategyInput;
  };
  /** 买家实付 */
  paid?: {
    minPaid?: StrategyInput;
    maxPaid?: StrategyInput;
  };
  /** 运费收入 */
  freight?: {
    minFee?: StrategyInput;
    maxFee?: StrategyInput;
  };
  /** 包含旗帜 */
  includeFlagList?: number[];
  /** 排除旗帜 */
  excludeFlagList?: number[];
  // ===============================
  /** 排除订单标签(合并规则、拆单策略、智能审核) */
  tagExcludeList?: IOption[];
  /** 店铺(预处理策略、智能审核策略) */
  shopIds?: string[];
  /** 分销商(预处理策略、智能分仓策略) */
  strategyDistributorId?: string;
  // ===========预处理策略==========
  /** 商品匹配类型 */
  goodsMatchType?: string[];
  /** 指定物流 */
  logisticsId?: string;
  /** 转异常 */
  exceptionOption?: IOption[];
  /** 添加标签 */
  preprocessAddTagList?: IOption[];
  /**店铺规格ID */
  shopSkuIds?: string;
  /**省 */
  provinceList?: IOption[][];
  /**市 */
  cityList?: IOption[][];
  /**区 */
  areaList?: IOption[][];
  /**详细地址，多个英文逗号分隔 */
  detailAddress?: string;
  // ===========智能审核==========
  /** 仓库 */
  warehouseId?: string;
  /**仓库多选 */
  warehouseIds?: { label?: string; value: string }[];
  /** 订单来源 */
  srcChannelType?: number;
  /** 订单类型 */
  businessType?: number;
  /** 卖家备注 */
  noteType?: number;
  /** 卖家备注关键词 */
  sellerNoteKeywords?: string;
  /** 买家留言 */
  remarkType?: number;
  /** 买家留言关键词 */
  buyerRemarkKeywords?: string;
  /** 包含订单标签 */
  tagIncludeList?: IOption[];
  // ==========合并规则===========
  /** 已合并的订单允许继续合并 */
  continueMerge?: boolean;
  /** 已拆分的订单允许继续合并 */
  splitContinueMerge?: boolean;
  /** 物流公司和物流单号不同时允许合并 */
  canMergeDifferentLogisticsCompanyWaybill?: boolean;
  /** 发货中的订单允许合并 */
  canMergeShipping?: boolean;
  /** 换货订单和补发订单允许合并 */
  canMergeChangeReissue?: boolean;
  /** 限制重量 */
  mergeWeight?: boolean;
  /** 合并规则-限制订单重量 */
  maxWeight?: number | string;
  /** 允许合并异常 */
  exceptionInclude?: IOption[];
  // ============拆分策略==============
  /** 拆分类型 */
  splitType?: number;
  /** 拆分出来的子订单重量 */
  splitWeight?: number | string;
  /** 拆单范围 */
  splitRange?: number;
  /** 排除已拆分的订单 */
  excludeSplit?: boolean;
  /** 排除已合并的订单 */
  excludeMerge?: boolean;
  // ===========智能快递==========
  /** 订单来源-多选 */
  srcChannelTypeList?: number[];
  /** 订单类型/业务类型-多选 */
  businessTypeList?: number[];
  /** 仓库-多选 */
  warehouseIdList?: string[];
  /** 分销商-多选 */
  distributorIdList?: string[];
  /** 供应商-多选 */
  supplierIdList?: string[];
  /** 快递可到地 */
  reachableAreaList?: IOption[][];
  /** 禁发地址 */
  disabledAddress?: string;
  // ===========赠品策略==========
  /** 促销类型 */
  giftType?: number;
  /** 促销商品范围 */
  goodsType?: number;
  /** 指定店铺商品ID */
  shopSpuIds?: string;
  /** 赠品阶梯 */
  stairInfo?: OrderFreeGiftStairDTO[];
  // ===========分销判断策略==========
  /** 指定供应商 */
  merchantId?: string;
  // ===========智能分仓策略==========
  /** 平台类型 */
  platformTypes?: IOption[];
  // ===========智能分仓策略(按库存)==========
  /**库存不足处理方式 */
  lowInventoryHandleType?: number;
  /**仓库分配优先级*/
  warehouseAssignPriorityList?: WarehouseAssignPriorityListDTO[];
} & StrategySelectCodesFormValues &
  StrategySelectTagsFormValues;

export type StrategyFormProps = {
  /** 表单内容 */
  children: React.ReactNode;
  /** 策略类型 */
  strategyType: number;
  /**  */
  echoId?: string;
  /** form实例 */
  form: FormInstance<OrderStrategyFormValues>;
  /** 策略表单id */
  formId: string;
  /** 表单props */
  formProps?: Omit<FormProps, 'enableUnsavedWarning'> & {
    labelWidth?: number | 'auto';
  };
  /** 是否编辑
   * @default false
   */
  isEdit?: boolean;
  /** 自定义校验 */
  onValidate?: () => Promise<boolean> | boolean;
  /** 回显策略额外操作 */
  onEcho?: (values: OrderStrategyFormValues) => void;
};

/** 分销判断策略表单项 */
export type DistributeJudgeStrategyFormValues = {
  /** 策略名称 */
  strategyName?: string;
  /** 优先级 */
  strategyOrder?: number | string;
  /** 备注 */
  remark?: string;
  /** 指定供应商 */
  merchantId?: string;
  /** 是否启用 */
  enable?: boolean;
  /** 店铺 */
  shopIds?: string[];
} & StrategySelectTagsFormValues &
  Omit<StrategySelectCodesFormValues, 'skuExcludeList'>;

export type WarehouseAssignPriorityListDTO = {
  /**仓库id */
  warehouseId?: string;
  /**仓库名称 */
  warehouseName?: string;
  /**优先级 */
  warehouseOrder?: number;
  /**省份 */
  provinces?: RegionTreeOption[];
};
