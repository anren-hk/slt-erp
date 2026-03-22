/**
 * https://open.pinduoduo.com/application/document/api?id=pdd.goods.cat.rule.get
 */

export interface PddSchemaDTO {
  goodsPropertiesRule: PddGoodsPropertiesRule;
  goodsServiceRule: PddGoodsServiceRule;
  goodsSkuRule: {
    priceRangeRatio: number;
    specNumLimit: number;
  };
  spuRule: PddSpuRule;
  /** 满2件折扣相关规则 */
  twoPiecesDiscountRule: PddTwoPiecesDiscountRule;
}

export interface PddTwoPiecesDiscountRule {
  /** 是否必须设置 */
  ifMustTwoPiecesDiscount: boolean;
  /** 允许的最大折扣 */
  maxTwoPiecesDiscount: number;
  /** 允许的最小折扣 */
  minTwoPiecesDiscount: number;
  /** 推荐的折扣 */
  recommendTwoPiecesDiscount: number;
}
export interface PddGoodsServiceRule {
  goodsServiceRuleMap: { [key: string]: PddServiceRule };
  // 1-国内普通商品
  goodsTypeList: number[];
}

export interface PddGoodsPropertiesRule {
  chooseAllQualifySpec: boolean;
  inputMaxSpecNum: string;
  properties: PddProperty[];
}

export interface PddProperty {
  /** 是否允许填写备注，仅当是销售属性时有意义 */
  canNote?: boolean;
  /** 可选择属性值数目，为0时代表不限。包括自定义的属性值和模版中给出的属性值 */
  chooseMaxNum?: number;
  /** 可自定义属性值数目，为0时代表不可自定义 */
  inputMaxNum?: number;
  /** 是否重要属性。填写重要属性有更多机会获取搜索、活动等场景流量 */
  isImportant?: boolean;
  /** 是否销售属性。销售属性需要在发商品时，商品属性上的属性值与规格中中的spec对应 */
  isSale?: boolean;
  /** 是否sku属性，sku维度的属性在商品发布时入参在sku对象下 */
  isSku?: boolean;
  /** 最大值。文本类型时，代表文本最大长度；数值类型时，代表数字最大值；时间类型时，代表时间最大值或天数/月数 */
  maxValue?: string;
  /** 最小值。文本类型时，代表文本最小长度；数值类型时，代表数字最小值；时间类型时，代表时间最小值或天数/月数 */
  minValue?: string;
  /** 属性名称 */
  name?: string;
  /** 销售属性对应的父规格id */
  parentSpecId?: string;
  /** 属性值类型。0=文本; 1=数值; 2=数值范围; 3=数值乘积-二维; 4=数值乘积-三维; 5=单项时间选择-年月日; 6=双项时间选择-年月日; 7=单项时间选择-年月; 8=双项时间选择-年月; 9=材质成分表 */
  propertyValueType: number;
  /** 属性id */
  refPid: string;
  /** 是否必填 */
  required?: boolean;
  /** 必填规则具体内容，当required=true且required_rule_type=1时有效，json格式 */
  requiredRule?: string;
  /** required=true时，0=当前属性必填，1=由已填写的其他属性值决定 */
  requiredRuleType?: number;
  /** 该属性的父属性 */
  showCondition?: {
    /** 父属性id */
    parentRefPid: string;
    /** 父属性值id，多个值任选其一即可，若为空表示任意值都可以 */
    parentVids: string[];
  }[];
  /** 小数点允许最大精度，为0时代表不允许输入小数 */
  valuePrecision: number;
  /** 可选属性值单位 */
  valueUnit: string[];
  /** 属性值列表 */
  values: {
    /** 扩展信息，表示颜色的色号。格式为ARGB */
    extendInfo: string;
    /** 分组信息 */
    group: {
      /** 组id */
      id: number;
      /** 组名称 */
      name: string;
    };
    /** 对应父属性值id，当其中父属性值被选中时该子属性值才可选 */
    parentVids: string[];
    /** 规格id，发商品时需要和sku上的spec对应 */
    specId: string;
    /** 属性值 */
    value: string;
    /** 基础属性值id */
    vid: string;
  }[];
}

interface PddServiceRule {
  /** 坏了包赔规则：0不可选、1可选、2必选 */ badClaimRule: number;
  /** 是否可以选择物流方式 */
  canSelectDeliveryType: boolean;
  /** 当日发货规则：0不可选、1可选 */
  deliveryOneDayRule: number;
  /** 假一赔十规则：0不可选、1可选、2必选 */
  foltRule: number;
  /** 缺重包退规则：0不可选、1可选、2必选 */
  lackOfWeightClaimRule: number;
  /** 保密发货：0不可选、1可选 */
  privacyDeliveryRule: number;
  /** 全国联保规则：0不可选、1可选 */
  quanGuoLianBaoRule: number;
  /** 7天无理由退换货规则：0不可选、1可选、2必选 */
  refundableRule: number;
  /** 可选承诺发货时间列表，单位：秒 */
  shipmentLimitSecondList: number[];
  /** 只换不修规则：0不可选、1可选 */
  zhiHuanBuXiuRule: number;
}

interface PddSpuRule {
  /** 标品管控类型。0=不管控；1=管控；2=不可换品 */
  controlType: number;
  /** 关键属性 */
  keyProp: {
    /** 关键属性名 */
    pname: string;
    /** 关键属性id */
    refPid: string;
  }[];
}
