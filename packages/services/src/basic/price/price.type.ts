export type BasicPriceRetrievalLevelConfigVO = {
  id?: string;
  defaultId: string;
  level: number;
  desc: string;
  enable: boolean;
  isHighlighted?: boolean;
};

export type BasicPriceRetrievalLevelConfigConfirmSaveParams = {
  type: number;
  configList: BasicPriceRetrievalLevelConfigVO[];
};

export type BasicPriceRetrievalLevelConfigQueryLevelPurchasePriceVO = {
  detailList: DetailListType[];
};

export type DetailListType = {
  skuId: string;
  price: number;
};
