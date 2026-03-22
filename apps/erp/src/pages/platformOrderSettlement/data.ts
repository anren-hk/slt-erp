export enum StatementTypeEnum {
  销售 = 1,
  售后 = 2,
}

export enum StatementStatusEnum {
  未对账 = 1,
  已对账 = 2,
  对账有差异 = 3,
}

export enum StatementSourceTypeEnum {
  手工对账 = 1,
  系统对账 = 2,
}

export enum WriteOffStatusEnum {
  未核销 = 1,
  已核销 = 2,
  核销失败 = 3,
}

export enum TradeStatusEnum {
  已发货 = 5,
  交易完成 = 6,
}

export enum WriteOffTypeEnum {
  手工核销 = 1,
  系统核销 = 2,
}

export enum ReconciliationPlatformType {
  淘系 = 1,
  京东 = 2,
  拼多多 = 3,
  抖音 = 4,
  快手 = 5,
  微信 = 6,
}

export enum MultiperiodEnum {
  是 = 1,
  否 = 2,
}
