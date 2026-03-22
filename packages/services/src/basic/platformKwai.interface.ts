export interface KwaiCategoryConfig {
  /**
   * 类目退款规则列表：
   * 1：支持7天无理由退货
   * 4：不支持7天无理由退货
   * 5：支持7天无理由退货(拆封后不支持)
   * 6：支持7天无理由退货(激活后不支持)
   * 7：支持7天无理由退货(安装后不支持)
   * 8：支持7天无理由退货(定制类不支持)
   * 9：支持7天无理由退货(使用后不支持)
   * 10：支持7天无理由退货(开窗后不支持)
   * 11：随时退过期退
   * 12：过期自动退
   * 13：不可退
   */
  refundRuleList: number[];
  /** 最长预售时间 */
  preSaleTime: number;
  /** 过敏包退，0-不可选 1-可选 2-必选 */
  allergyRefund: string;
  /** 坏了包退，0-不可选 1-可选 2-必选 */
  freshRotRefund: string;
  /** 破损包退，0-不可选 1-可选 2-必选 */
  brokenRefund: string;
  /** 足斤足两，0-不可选 1-可选 2-必选 */
  weightGuarantee: string;
  /** 3:4主图最小填写张数 */
  threeQuartersImageMinCount: number;
}

export interface KwaiCategoryPropConfig {
  /** 属性id */
  propId: number;
  /** 属性名称 */
  propName: string;
  /** 是否有前置条件 */
  preConstraint: boolean;
  /** 前置条件信息列表 */
  prePropValues: {
    propId: number;
    propValues: { propValueId: string; propValue: string }[];
  };
  /** 是否必填 */
  required: boolean;
  /** 最大可选数量 */
  propValueMaximum: number;
  /** 排序顺序 */
  sortNum: number;
  /** 输入规则 */
  propInputConfig?: {
    dateInputConfig?: {
      /**
       * 日期类型，决定rangeList里日期的格式
       * daterange："yyyy-MM-dd"
       * monthrange："yyyy-MM"
       * yearrange："yyyy"
       */
      type: 'daterange' | 'monthrange' | 'yearrange';
      /**
       * 日期字符串，下标为0代表起始时间，下标为1结束时间
       * @example ["2020-10-1","2020-10-11"]
       */
      rangeList: string[];
    };
    inputFormatConfig?: {
      /** 字符串匹配模式，正则语法 */
      patternList: string[];
      /** 是否有长度限制 */
      useLimit: boolean;
      /** 长度最大值 */
      max: number;
      /** 长度最小值 */
      min: number;
      /** 错误信息 */
      message: string;
    };
    imageInputConfig?: {
      /** 最小上传图片数量 */
      minCount: number;
      /** 最大上传图片数量 */
      maxCount: number;
      /** 最小宽度，单位：像素 */
      minWidth: number;
      /** 最小高度，单位：像素 */
      minHeight: number;
    };
  };
  /**
   * 输入类型。
   * TEXT：文本
   * CHECKBOX：多选
   * NUMBER：数字
   * EMAIL：email
   * DATETIME：时间
   * URL：链接
   * DATETIMERANGE：时间段
   * RADIO：单选
   * IMAGE：图片
   * INVALID_PROP_INPUT_TYPE：无效值
   */
  propInputType: string;
  /** 单位属性结构体 */
  unitProp: {
    /** 单位属性id */
    unitPropValueId: string;
    /** 单位属性名称 */
    unitPropValueName: string;
  }[];
  /** 是否支持自定义属性输入 */
  customInput: boolean;
}

export interface KwaiGetItemCategoryConfigResponse {
  categoryConfig: KwaiCategoryConfig;
  categoryPropSwitch: boolean;
  propConfigs: KwaiCategoryPropConfig[];
}
