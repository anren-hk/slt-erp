import type { MerchantType } from '@slt/utils';

export type MerchantAlertProps = {
  merchantType: MerchantType;
  onQuery: () => void;
};

export type MerchantAlertRef = {
  reloadCount: () => void;
};
