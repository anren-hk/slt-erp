export interface AddItemPropValue {
  /** 属性id（规格数量上限200，规格值数量上限500） */
  propId: number;

  /** 单选属性 (根据open.item.category.config中propInputType和required判断是否必填) */
  radioPropValue?: CategoryPropValueParam;

  /** 多选属性 (根据open.item.category.config中propInputType和required判断是否必填) */
  checkBoxPropValuesList?: CategoryPropValueParam[];

  /** 文本属性值 (根据open.item.category.config中propInputType和required判断是否必填，不允许传空字符串) */
  textPropValue?: string;

  /** 时间戳属性 (根据open.item.category.config中propInputType和required判断是否必填) */
  datetimeTimestamp?: string;

  /** 时间范围属性 (根据open.item.category.config中propInputType和required判断是否必填) */
  dateRange?: DateRangeParam;

  /** 序号，open.item.category.config返回 */
  sortNum: number;

  /** 图片属性列表 (根据open.item.category.config中propInputType和required判断是否必填) */
  imagePropValues?: string[];

  /** 属性名称 */
  propName?: string;

  /** 属性别名 */
  propAlias?: string;

  /**
   * 输入类型
   * 1-文本 2-checkbox 3-数字 4-邮箱 5-日期 6-url地址 7-时间范围 8-单选框 9-图片
   */
  inputType?: number;

  /**
   * 属性类型
   * 1-sku属性 2-商品属性
   */
  propType?: number;

  /** 单位属性值Id，open.item.category.config返回 */
  unitPropValueId?: string;

  /** 单位属性值名称 */
  unitPropValueName?: string;
}

/** 单选属性值参数 */
interface CategoryPropValueParam {
  propValueId: string;
  propValue: string;
}

/** 时间范围参数 */
interface DateRangeParam {
  startTimeTimestamp: string;
  endTimeTimestamp: string;
}
