import type { ChannelCodeEnum, ControlType } from './constants';

export type DragResizeParams = {
  width?: number;
  height?: number;
  left?: number;
  top?: number;
};

/**控件信息 */
export type ControlInfo = {
  id: string;
  /**控件类型 */
  type: ControlType;
  label: string;
  value: string;
  /**别名-表格控件列名 */
  reName?: string;
  /**备注说明信息 */
  remark?: string;
  style: ControlStyle;
  /**表格表头 */
  header?: ControlInfo[];
  /**表格主体 */
  body?: ControlInfo[];
  /** 商品明细 */
  fieldList?: { label: string; value: string }[];
};

/**控件样式信息 */
export type ControlStyle = {
  width: number;
  height: number;
  left: number;
  top: number;
  fontFamily?: string;
  fontSize?: number;
  fontWeight?: string;
  textAlign?: string;
  opacity?: number;
  fontStyle?: string;
  textDecoration?: string;
};

export type FormValues = {
  /**模板名称 */
  templateName: string;
  /**自定义区域宽度 */
  width: number;
  /**自定义区域高度 */
  height: number;
  /**打印机 */
  printer: string;
};

/**模板类型list */
export type TemplateInfo = {
  /**面单渠道code*/
  channelNo?: ChannelCodeEnum;
  /**自定义区域宽度-mm */
  customWidth: number;
  /**自定义区域高度-mm */
  customHeight: number;
  /**模板宽度-mm */
  standardWidth?: number;
  /**模板高度-mm */
  standardHeight?: number;
  /**标准模板预览图片url */
  standardTemplateImageUrl?: string;
};

export type BasicTemplateFieldInfoItem = {
  title: string;
  fieldList: BasicFieldDTO[];
};

export type BasicFieldDTO = {
  label: string;
  value: string;
  /** 商品明细 */
  fieldList?: { label: string; value: string }[];
};

export type TransformPrintLanguageParams = {
  channelCode?: ChannelCodeEnum;
  width: number;
  height: number;
  controlList: ControlInfo[];
};

/**商品组合打印项配置 */
export type GoodsGroupInfoDTO = BasicFieldDTO & {
  /**相同规格编码的商品汇总打印 */
  summarySkuNum?: boolean;
};
