import { enumTransformArray } from '@slt/base-utils';
import { GoodsInfoSyncConfigField } from '@slt/utils';

export enum EFormItemText {
  HasAppointExpress = '允许客户指定快递',
  HasPushOrder = '允许客户推送库存不足的订单',
  HasPlaceOrder = '允许未设置分销价格的商品下单',
}

export enum EPriceDisplayOptions {
  // 基础分销价
  DisplayBaseDistributionPrice = 0,
  // 标准售价
  DisplayRetailPrice = 1,
  // 隐藏价格
  HidePriceDisplayCooperation = 2,
}

export enum EFormItemTextSpan {
  HasAppointExpressSpan = '开启后，订单将默认以客户指定的快递进行发货',
  HasPushOrderSpan = '开启后，若订单存在库存不足的商品，客户依然能推送成功',
  HasPlaceOrderSpan = '开启后，没有设置分销价格的商品，会自动取值=99999',
}

export type ProductConfigFormValues = {
  /** 自动引用 */
  autoReference: boolean;
  /** 自动更新 */
  autoUpdate: boolean;
  /** 商品信息自动同步平台铺货资料 */
  autoSync: boolean;
  /** 自动同步的信息字段 */
  autoSyncFields?: string[];
};
