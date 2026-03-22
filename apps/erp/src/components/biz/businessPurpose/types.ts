import type { CooperationDetailList } from '@slt/services';
import type { BusinessPurposeType } from '@slt/utils';
export type BusinessPurposeValue = {
  businessPurpose: BusinessPurposeType;
  id?: string;
}[];

export type BusinessPurposeProps = {
  type: 'supplier' | 'distributor';
  mode: 'add' | 'edit';
  id?: string;
  value?: BusinessPurposeValue;
  onChange?: (value: BusinessPurposeValue) => void;
  showOnlineDistribution?: boolean;
  showOfflinePurchase?: boolean;
};
