import type { StrOption } from '@slt/base-ui';
import {
  platformBillSubType,
  PlatformBillType,
} from '../platformOriginalBill/constants';
import { PlatformTypeEnum } from '@slt/utils';

export type ProcessingRulesDTO = {
  conditionType: ConditionTypeEnum;
  platformBillField: number;
  platformBillFieldType: PlatformBillFieldTypeEnum;
  platformBillFieldValue: {
    /** 1=满足; 2=并且; 3=或者 */
    conditionType: ConditionTypeEnum;
    /** 规则描述 */
    fieldValue: string;
  }[];
};

export type ProcessingRulesFormValues = {
  /** 平台 */
  billType?: string;
  /** 账单项目 */
  project?: StrOption;
  /** 规则 */
  conditionList?: ProcessingRulesDTO[];
};

export enum ConditionTypeEnum {
  '满足' = 1,
  '并且' = 2,
  '或者' = 3,
}

export enum PlatformBillFieldTypeEnum {
  '包含' = 1,
  '以...开头' = 2,
  '以...结尾' = 3,
  '大于' = 4,
}

export type PlatformBillTypeParamsType = {
  /** 账单类别 */
  type: number;
  /** 账单子类别 */
  subType: number;
  /** 平台类型 */
  platformType: number;
};

export const platformBillTypeList: {
  /** 平台下拉选择内容 */
  label: string;
  /** 标识下拉选项 */
  value: string;
  /** 获取账单项目时的参数 */
  params: PlatformBillTypeParamsType;
}[] = [
  {
    label: '淘系(支付宝)',
    value: '113',
    params: {
      type: PlatformBillType.淘系账单,
      subType: platformBillSubType.淘系支付宝账单,
      platformType: PlatformTypeEnum.淘宝,
    },
  },

  {
    label: '淘系(微信)',
    value: '123',
    params: {
      type: PlatformBillType.淘系账单,
      subType: platformBillSubType.淘系微信账单,
      platformType: PlatformTypeEnum.淘宝,
    },
  },
  {
    label: '京东(日账单)',
    value: '215',
    params: {
      type: PlatformBillType.京东账单,
      subType: platformBillSubType.京东日账单,
      platformType: PlatformTypeEnum.京东,
    },
  },
  {
    label: '京东(钱包)',
    value: '225',
    params: {
      type: PlatformBillType.京东账单,
      subType: platformBillSubType.京东钱包,
      platformType: PlatformTypeEnum.京东,
    },
  },
  {
    label: '拼多多',
    value: '316',
    params: {
      type: PlatformBillType.拼多多账单,
      subType: platformBillSubType.拼多多货款账单,
      platformType: PlatformTypeEnum.拼多多,
    },
  },
  {
    label: '抖音',
    value: '417',
    params: {
      type: PlatformBillType.抖音账单,
      subType: platformBillSubType.抖音资金流水,
      platformType: PlatformTypeEnum.抖音,
    },
  },
  {
    label: '快手(贷款)',
    value: '518',
    params: {
      type: PlatformBillType.快手账单,
      subType: platformBillSubType.快手货款账单,
      platformType: PlatformTypeEnum.快手,
    },
  },
  {
    label: '快手(结算后退款)',
    value: '528',
    params: {
      type: PlatformBillType.快手账单,
      subType: platformBillSubType.快手结算后退款账单,
      platformType: PlatformTypeEnum.快手,
    },
  },
  {
    label: '快手(安心钱包)',
    value: '538',
    params: {
      type: PlatformBillType.快手账单,
      subType: platformBillSubType.快手安心钱包,
      platformType: PlatformTypeEnum.快手,
    },
  },
  {
    label: '微信小店',
    value: '6112',
    params: {
      type: PlatformBillType.微信小店账单,
      subType: platformBillSubType.微信视频号资金流水,
      platformType: PlatformTypeEnum.视频号小店,
    },
  },
  {
    label: '有赞',
    value: '719',
    params: {
      type: PlatformBillType.其他平台账单,
      subType: platformBillSubType.其他平台账单,
      platformType: PlatformTypeEnum.有赞,
    },
  },
  {
    label: '小红书',
    value: '7110',
    params: {
      type: PlatformBillType.其他平台账单,
      subType: platformBillSubType.其他平台账单,
      platformType: PlatformTypeEnum.小红书,
    },
  },
  {
    label: '快团团',
    value: '7111',
    params: {
      type: PlatformBillType.其他平台账单,
      subType: platformBillSubType.其他平台账单,
      platformType: PlatformTypeEnum.快团团,
    },
  },
  {
    label: '孔夫子',
    value: '7113',
    params: {
      type: PlatformBillType.其他平台账单,
      subType: platformBillSubType.其他平台账单,
      platformType: PlatformTypeEnum.孔夫子,
    },
  },
  // TODO - 抖音暂不支持
  // {
  //   label: '抖音供销',
  //   value: '7115',
  //   params: {
  //     type: PlatformBillType.其他平台账单,
  //     subType: platformBillSubType.其他平台账单,
  //     platformType: PlatformTypeEnum.抖音供销,
  //   },
  // },
  {
    label: '微店',
    value: '7116',
    params: {
      type: PlatformBillType.其他平台账单,
      subType: platformBillSubType.其他平台账单,
      platformType: PlatformTypeEnum.微店,
    },
  },
  {
    label: '百度优选',
    value: '7117',
    params: {
      type: PlatformBillType.其他平台账单,
      subType: platformBillSubType.其他平台账单,
      platformType: PlatformTypeEnum.百度优选,
    },
  },
];
