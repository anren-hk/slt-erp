import type { StrOption } from '@slt/base-ui';
import type { OmsCommissionDrawDetailListPageParams } from '@slt/services';
import type { Dayjs } from 'dayjs';

export type ChargeCommissionDetailsSearchValues =
  OmsCommissionDrawDetailListPageParams & {
    customer?: StrOption;
    deliveryTime?: Dayjs[];
    createTime?: Dayjs[];
    orderCreateTime?: Dayjs[];
    payTime?: Dayjs[];
    commissionDetailsTime?: string;
  };

export type CheckDetailsParams = {
  customer?: StrOption;
  createTime?: Dayjs[];
  createTimeStart?: string;
  createTimeEnd?: string;
};

export type ChargeCommissionDetailsRef = {
  checkDetails: (data: CheckDetailsParams) => void;
  onReload: () => void;
};

export type ShopOption = StrOption & {
  logoUrl?: string;
};
