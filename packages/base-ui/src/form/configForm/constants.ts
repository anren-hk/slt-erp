import type { InputNumberConfigDTO } from './ConfigForm.types';

/** row gutter  */
export const DEFAULT_COL_GUTTER = 16;

/** col offset */
export const DEFAULT_COL_OFFSET = 0;

/**
 * 默认将一列展示 6 份。即一列展示6个搜索项
 * 没有通过 span 去计算，方便单独控制每一个的 col 的 span 大小
 */
export const DEFAULT_PROPORTION = 6;

/** row 一列的大小 */
export const ONE_COLUMNS_LENGTH = 24;

/** inputNumber属性 */
export const inputNumberProps: InputNumberConfigDTO = {
  /** 金额 */
  price: {
    precision: 2,
    step: 0.01,
  },
  /** 折扣 */
  discount: {
    precision: 2,
    step: 0.01,
    max: 1,
  },
  /** 以元为单位的精度到毫 单价 */
  unitPrice: {
    precision: 4,
    step: 0.0001,
  },
  /** 重量 */
  weight: {
    // TODO：后续统一处理
    precision: 3,
    step: 0.001,
  },
  /** 以千克为单位的精度到毫克 重量 */
  milliGramWeight: {
    precision: 6,
    step: 0.000001,
  },
  /** 保留4位小数的重量 */
  fourDecimalsWeight: {
    precision: 4,
    step: 0.0001,
  },
  /** 整数 */
  int: {
    precision: 0,
    step: 1,
  },
  /** 税率 */
  taxRate: {
    precision: 2,
    step: 0.01,
    min: 0,
    max: 100,
  },
};

export const weightInputNumberProps = {
  precision: 6,
  step: 0.000001,
};

/** 范围选择组件类型，需要在表单查询是为接口传入开始和结束两个字段 */
export const RANGE_FORM_ITEM_TYPE = [
  'rangePicker',
  'rangeInputNumber',
  'quickRangePicker',
];

/** ConfigForm渲染表单项时不需要Form.Item包裹的valueType */
export const NO_NEED_FORM_ITEM_WRAP_TYPE = ['collection'];
