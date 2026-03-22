export interface WeiXinSchemaDTO {
  info: {
    catId: string;
    name: string;
  };
  attr: {
    shopNoShipment: boolean;
    accessPermitRequired: boolean;
    preSale: boolean;
    sevenDayReturn: boolean;
    brandList: any[];
    deposit: string;
    productAttrList: WeiXinAttrList[];
    saleAttrList: WeiXinAttrList[];
    transactionFeeInfo: {
      basisPoint: string;
      originalBasisPoint: number;
    };
    couponRule: {
      discountRatioLimit: number;
      discountLimit: number;
    };
    floorPrice: string;
    confirmReceiptDays: string;
  };
  productQuaList: {
    quaId: string;
    needToApply: boolean;
    tips: string;
    mandatory: boolean;
    name: string;
  }[];
}

export interface WeiXinAttrList {
  name: string;
  type: string;
  typeV2: string;
  value: string;
  isRequired: boolean;
}
