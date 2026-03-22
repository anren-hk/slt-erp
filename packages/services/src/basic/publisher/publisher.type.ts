export type PublisherBaseInfoBO = {
  id: string;
  publisherId: number;
  merchantCustomName: string;
  merchantNo: string;
  merchantShortName?: string;
  publisherInfo?: {
    label: string;
    value: number;
  };
  spellCode?: string;
  remark?: string;
  enable?: boolean;
  cascadeNodeList?: {
    label: string;
    value: number;
  }[];
};

export type PublisherContactInfoBO = {
  contactName?: string;
  mobile?: string;
  addressId?: string;
  addressInfo?: string[];
  detailAddress?: string;
  cascadeNodeList: { label: string; value: string }[];
};

export type PublisherAccountInfoBO = {
  accountName?: string;
  bankAccount?: string;
  openingBank?: string;
  openingBankNo?: string;
};

export type PublisherSearchParam = {
  page: number;
  pageSize: number;
  quickQuery?: number;
  enable?: boolean;
};

export type PublisherInfoVo = {
  id: string;
  baseInfo: PublisherBaseInfoBO;
  contactInfo: PublisherContactInfoBO;
  accountInfo: PublisherAccountInfoBO;
};
