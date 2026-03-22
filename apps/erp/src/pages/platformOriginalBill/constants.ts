import { PlatformTypeEnum } from '@slt/utils';

export enum Direction {
  '支出' = 1,
  '收入' = 2,
}

export enum PlatformBillType {
  '淘系账单' = 1,
  '京东账单' = 2,
  '拼多多账单' = 3,
  '抖音账单' = 4,
  '快手账单' = 5,
  '微信小店账单' = 6,
  '其他平台账单' = 7,
}

export const platformBillSubType = {
  淘系支付宝账单: 1,
  淘系微信账单: 2,
  京东日账单: 1,
  京东钱包: 2,
  拼多多货款账单: 1,
  抖音资金流水: 1,
  快手货款账单: 1,
  快手结算后退款账单: 2,
  快手安心钱包: 3,
  微信视频号资金流水: 1,
  其他平台账单: 1,
};

export const summaryData = [
  {
    key: 'incomeAmount',
    needDecimals: 2,
  },
  {
    key: 'spendAmount',
    needDecimals: 2,
  },
];

export const shopPlatformTypes = {
  [PlatformBillType['淘系账单']]: [
    PlatformTypeEnum.淘宝,
    PlatformTypeEnum.天猫,
    PlatformTypeEnum.淘工厂,
  ],
  [PlatformBillType['京东账单']]: [PlatformTypeEnum.京东],
  [PlatformBillType['拼多多账单']]: [PlatformTypeEnum.拼多多],
  [PlatformBillType['抖音账单']]: [
    PlatformTypeEnum.抖音,
    PlatformTypeEnum.抖音供销,
  ],
  [PlatformBillType['快手账单']]: [PlatformTypeEnum.快手],
  [PlatformBillType['微信小店账单']]: [PlatformTypeEnum.视频号小店],
  [PlatformBillType['其他平台账单']]: [
    PlatformTypeEnum.淘宝,
    PlatformTypeEnum.天猫,
    PlatformTypeEnum.淘工厂,
    PlatformTypeEnum.京东,
    PlatformTypeEnum.拼多多,
    PlatformTypeEnum.抖音,
    PlatformTypeEnum.抖音供销,
    PlatformTypeEnum.快手,
    PlatformTypeEnum.视频号小店,
    PlatformTypeEnum.有赞,
    PlatformTypeEnum.小红书,
    PlatformTypeEnum.快团团,
    PlatformTypeEnum.孔夫子,
    PlatformTypeEnum.微店,
    PlatformTypeEnum.百度优选,
  ],
};
