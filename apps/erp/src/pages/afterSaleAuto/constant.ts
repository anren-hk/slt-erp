import { StrategyConditionTypeEnum } from '@slt/services';
import type { Strategy } from './type';
import { PlatformTypeEnum } from '@slt/utils';
/***策略模板,目前暂时只支持退货入仓自动同意退款 */
export enum AfterSaleStrategyType {
  /** 退货入仓自动同意退款 */
  AUTO_REFUND_AFTER_RETURN = '1',
  /** 自动同意退货 */
  AUTO_RETURN = '2',
  /** 自动同意换货 */
  AUTO_EXCHANGE = '3',
  /** 未发货自动同意退款 */
  AUTO_REFUND_NO_UPDATE = '4',
  /** 自动发送快递商 */
  AUTO_SEND_EXPRESS = '5',
}

export const STRATEGY_OPTIONS: Strategy[] = [
  {
    id: AfterSaleStrategyType.AUTO_REFUND_NO_UPDATE,
    title: '未更新自动同意退款',
    description: '订单发货到客户未更新状态，满足策略条件自动同意退款',
    disabled: true,
  },
  {
    id: AfterSaleStrategyType.AUTO_RETURN,
    title: '自动同意退货',
    description: '订单达到策略条件申请退货退款，满足策略条件自动同意退货',
    disabled: true,
  },
  {
    id: AfterSaleStrategyType.AUTO_EXCHANGE,
    title: '自动同意换货',
    description: '订单达到策略条件申请换货，满足策略条件自动同意换货',
    disabled: true,
  },
  {
    id: AfterSaleStrategyType.AUTO_REFUND_AFTER_RETURN,
    title: '退货入仓自动同意退款',
    description:
      '订单达到策略条件申请退货并且已经完成入仓操作，满足策略条件自动同意退款',
  },
  {
    id: AfterSaleStrategyType.AUTO_SEND_EXPRESS,
    title: '自动发送快递商',
    description: '订单达到策略条件申请退货退款，满足策略条件自动同意退货',
    disabled: true,
  },
] as const;

/***生效状态，未开始、生效中、已失效、长期有效 */
export const EFFECTIVE_STATUS_OPTIONS = [
  { label: '未开始', value: 1 },
  { label: '生效中', value: 2 },
  { label: '已失效', value: 3 },
  { label: '长期有效', value: 4 },
] as const;

/**策略类型 */
export enum StrategyTypeEnum {
  /**系统自动化策略 */
  SystemAutoStrategy = 1,
  /**AG自动化策略 */
  AgAutoStrategy = 2,
}

/*** 系统自动化策略、AG自动化策略*/
export const AUTOMATION_STRATEGY_OPTIONS = [
  {
    title: '系统自动化策略',
    description: '使用书链通售后自动化策略实现自动退款，简单快捷',
    value: StrategyTypeEnum.SystemAutoStrategy,
    platformCategoryList: [
      PlatformTypeEnum.淘宝,
      PlatformTypeEnum.天猫,
      PlatformTypeEnum.拼多多,
      PlatformTypeEnum.抖音,
      PlatformTypeEnum.视频号小店,
      PlatformTypeEnum.小红书,
      PlatformTypeEnum.快手,
      PlatformTypeEnum.有赞,
    ],
    operations: ['同意退款'],
    statusList: ['线上售后类型为【退货退款】', '线上售后状态为【待商家收货】'],
  },
  {
    title: 'AG自动化策略',
    description:
      '使用平台提供的AG自动化策略去实现自动退款（需在店铺后台创建响应的策略）',
    value: StrategyTypeEnum.AgAutoStrategy,
    platformCategoryList: [
      PlatformTypeEnum.淘宝,
      PlatformTypeEnum.天猫,
      PlatformTypeEnum.拼多多,
      PlatformTypeEnum.抖音,
    ],
    operations: ['同意退款'],
    statusList: ['线上售后类型为【退货退款】', '线上售后状态为【待商家收货】'],
    tooltip: [
      {
        title: '淘宝天猫（AG）',
        link: 'https://qn.taobao.com/home.htm/trade-platform/refund-list?tabKey=2',
        desc: '售后小助手-创建策略-ERP退货入仓自动同意退款',
      },
      {
        title: '抖音',
        link: 'https://fxg.jinritemai.com/ffa/maftersale/aftersale/assistant/list',
        desc: '退款管理-自动退款工具-ERP入仓自动退款',
      },
      {
        title: '拼多多',
        link: 'https://mms.pinduoduo.com/aftersales/aftersale_auto/tpl_list',
        desc: ' 售后工作台-售后小助手-ERP入仓自动退款',
      },
    ],
  },
] as const;

export enum RangeTypeEnum {
  相等 = 1,
  包含 = 2,
  大于 = 3,
  大于等于 = 4,
  小于 = 5,
  小于等于 = 6,
  范围 = 7,
}

/*** 表单字段映射 */
export const Field_MAP_ENUM = {
  shopIds: {
    conditionType: StrategyConditionTypeEnum.shopIds,
    compareType: RangeTypeEnum.包含,
  },
  singleRefundLimit: {
    conditionType: StrategyConditionTypeEnum.singleRefundLimit,
    compareType: RangeTypeEnum.小于等于,
  },
  refundReason: {
    conditionType: StrategyConditionTypeEnum.refundReason,
    compareType: RangeTypeEnum.包含,
  },
  receiveStatus: {
    conditionType: StrategyConditionTypeEnum.receiveStatus,
    compareType: RangeTypeEnum.包含,
  },
} as const;
