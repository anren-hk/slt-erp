import type { StrOption } from '@slt/base-ui';
import type { OmsCommissionDrawListPageParams } from '@slt/services';
import type { Dayjs } from 'dayjs';

export type ChargeCommissionOverviewSearchValues =
  OmsCommissionDrawListPageParams & {
    customer?: StrOption;
    createTime?: Dayjs[];
  };
