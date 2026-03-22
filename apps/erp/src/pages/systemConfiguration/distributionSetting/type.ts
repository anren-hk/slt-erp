export enum EFormItemText {
  HasSplitOrder = '允许供应商拆分我的订单',
  HasEncryptShopName = '推送订单给供应商时，将店铺名称加密显示为“*****”',
  HasEncryptSellerName = '推送订单给供应商时，将买家呢称加密显示为“*****”',
  HasPrioritySelfDelivery = '优先自己发货，分销商品在自己仓库库存充足时，识别为自发订单，不推送供应商发货',
  HasAutoSplitOrder = '自动按供应商拆分订单',
}

export enum EFormItemTextSpan {
  HasSplitOrderSpan = '供应批量拆分订单后，我的订单也会被同步拆分',
  HasPrioritySelfDeliverySpan = '分销商品在自己仓库库存充足时，识别为自发订单，不推送供应商发货',
  HasAutoSplitOrderSpan = '订单中有不同供应商的商品时，自动按供应商拆分订单',
  PaymentOrderSpan = '分销订单推送至供应商时，订单将按照此顺序扣减额度',
}
