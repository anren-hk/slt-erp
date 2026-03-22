import type { Dayjs } from 'dayjs';

export type EditNoticeModalFormData = {
  notice?: string;
};

export type EditCoopModalFormData = {
  precautionsBeforeCooperation?: string;
  orderCutoffTime?: Dayjs;
  orderCutoffExplanation?: string;
  afterSaleSupport: boolean;
  afterSaleReceiverName?: string;
  afterSaleReceiverMobile?: string;
  afterSaleReceiverAddress?: Array<string>;
  afterSaleReceiverAddressDetail?: string;
  afterSaleLiabilityExplanation?: string;
  autoDetect?: string;
};
