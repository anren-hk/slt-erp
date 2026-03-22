import {
  AlignCenterOutlined,
  AlignLeftOutlined,
  AlignRightOutlined,
  BoldOutlined,
  ItalicOutlined,
  UnderlineOutlined,
} from '@slt/base-ui';

/**面单渠道code-平台类型枚举值 */
export enum ChannelCodeEnum {
  /**菜鸟 */
  'CN' = 'CN',
  /**京东无界 */
  'JDWJ' = 'JDWJ',
  /**拼多多 */
  'PDD' = 'PDD',
  /**抖音 */
  'DY' = 'DY',
  /**快手 */
  'KS' = 'KS',
  /**有赞 */
  'YZ' = 'YZ',
  /**小红书 */
  'XHS' = 'XHS',
  /**微信小店 */
  'WXSTORE' = 'WXSTORE',
}

/**自定义模板-具体类型 */
export enum CustomTemplateType {
  /**销售-发货单 */
  'deliveryOrder' = 2,
  /**销售-汇总单 */
  'summaryOrder' = 3,
}

export const defaultOtherStyle = {
  fontFamily: 'SimSun',
  fontSize: 10,
  fontWeight: 'normal',
  textAlign: 'left',
  opacity: 1,
};

/**默认样式 */
export const defaultStyle = {
  width: 40,
  height: 6,
  left: 0,
  top: 0,
  ...defaultOtherStyle,
};

/** 默认表格总宽度 mm*/
export const defaultTableWidth = 200;
/** 默认表格列宽 mm*/
export const defaultColumnWidth = 40;

/** 默认表格列宽比例*/
export const defaultColumnWidthRatio = 0.2;

/** 默认表格列高 mm*/
export const defaultColumnHeight = 18;

/** 表格最小列宽 mm*/
export const minColumnWidth = 10;

export const minNum = 1;
export const maxNum = 999;

/**控件类型 */
export enum ControlType {
  /**基础控件 */
  'Basic' = 1,
  /**组合控件-商品明细 */
  'Group' = 2,
  /**自定义文本控件 */
  'CustomText' = 3,
  /**图片控件 */
  'Picture' = 4,
  /*表格控件 */
  'Table' = 5,
}

/**组合控件-商品明细控件名称（value值） */
export const controlTypeGroupName = 'goodsGroupInfo';

export enum InputType {
  'Select' = 'select',
  'Button' = 'button', //button组件用于单选,再次点击取消选择
  'RadioGroup' = 'radioGroup',
  'InputNumber' = 'inputNumber',
}

/**控件宽高 */
export const sizeOptions = [
  {
    controlType: InputType.InputNumber,
    title: '宽度',
    field: 'width',
    style: { width: 70 },
    unit: 'mm',
    min: minNum,
    max: maxNum,
  },
  {
    controlType: InputType.InputNumber,
    title: '高度',
    field: 'height',
    style: { width: 70 },
    unit: 'mm',
    min: minNum,
    max: maxNum,
  },
];

/**控件边距 */
export const posOptions = [
  {
    controlType: InputType.InputNumber,
    title: '左边距',
    field: 'left',
    style: { width: 70 },
    unit: 'mm',
    min: 0,
    max: maxNum,
  },
  {
    controlType: InputType.InputNumber,
    title: '上边距',
    field: 'top',
    style: { width: 70 },
    unit: 'mm',
    min: 0,
    max: maxNum,
  },
];

/**字体样式 */
export const styleOptions = [
  {
    controlType: InputType.Button,
    title: '加粗',
    field: 'fontWeight',
    node: <BoldOutlined />,
    checked: 'bold',
    unChecked: 'normal',
  },
  {
    controlType: InputType.Button,
    title: '斜体',
    field: 'fontStyle',
    node: <ItalicOutlined />,
    checked: 'italic',
    unChecked: 'normal',
  },
  {
    controlType: InputType.Button,
    title: '下划线',
    field: 'textDecoration',
    node: <UnderlineOutlined />,
    checked: 'underline',
    unChecked: 'none',
  },
];

/**对齐方式 */
export const alignOption = {
  controlType: InputType.RadioGroup,
  field: 'textAlign',
  options: [
    { label: <AlignLeftOutlined title="左对齐" />, value: 'left' },
    { label: <AlignCenterOutlined title="居中对齐" />, value: 'center' },
    { label: <AlignRightOutlined title="右对齐" />, value: 'right' },
  ],
  defaultValue: 'left',
};

/**控件内容样式 */
export const commonOptions = [
  {
    controlType: InputType.Select,
    title: '字体',
    field: 'fontFamily',
    options: [
      {
        label: '宋体',
        value: 'SimSun',
      },
      {
        label: '楷体',
        value: 'KaiTi',
      },
      {
        label: '黑体',
        value: 'SimHei',
      },
    ],
    defaultValue: 'SimSun',
    style: { width: '100%' },
  },
  {
    controlType: InputType.Select,
    title: '字号',
    field: 'fontSize',
    options: new Array(29)
      .fill(1)
      .map((_, idx) => ({ label: idx + 4, value: idx + 4 })),
    defaultValue: 10,
    style: { width: '100%' },
  },
  {
    controlType: InputType.Select,
    title: '透明度',
    field: 'opacity',
    options: [
      { labe: '0', value: 0 },
      ...new Array(9).fill(1).map((_, idx) => {
        const num = ((idx + 1) * 0.1).toFixed(1);
        return {
          label: num,
          value: Number(num),
        };
      }),
      { labe: '1', value: 1 },
    ],
    defaultValue: 1,
    style: { width: '100%' },
  },
];

/**默认物流面单模板背景图 */
export const defaultTemplateBgUrl =
  'https://staticcdn.shuliantong.cn/app/upload/forever/prod/basic/default/49/1554251_599_1024_ce982acc46c8-4102-aec4-9292cd738c86.png';

export const textAlignObj = {
  left: 'flex-start',
  center: 'center',
  right: 'flex-end',
};

/**物流打印模板-商品明细打印项推荐组合 */
export const recommendGoodsGroupList = [
  { label: '[规格编码][【数量】]', value: '[规格编码][【数量】]' },
  {
    label: '[商品名称][规格][【数量】]',
    value: '[商品名称][规格][【数量】]',
  },
  {
    label: '[商品简名][规格][【数量】]',
    value: '[商品简名][规格][【数量】]',
  },
];

/**物流打印模板-默认商品明细打印项 */
export const defaultGoodsGroupInfo = {
  label: '[商品名称][规格][【数量】]',
  value: controlTypeGroupName,
  fieldList: [
    {
      label: '[商品名称]',
      value: 'goodsName',
    },
    {
      label: '[规格]',
      value: 'skuName',
    },
    {
      label: '[【数量】]',
      value: 'goodsNum',
    },
  ],
};
