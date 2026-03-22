import type { IOption } from '@slt/base-ui';
import type { UserType } from '@slt/utils';

export type CreditChangeDetailFormValues = {
  distributorId?: string;
  supplierId?: string;
  collaborateStatus?: string;
  financeSynergy?: string;
};

export type CreditChangeDetailRef = {
  onCheckAppointDetail: (customer: IOption, role: UserType) => void;
};
