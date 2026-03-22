import {
  type DistributorExtraType,
  type SupplierExtraType,
  UserTagType,
} from '@slt/services';
import { MerchantSourceTypeEnum } from '@slt/utils';

/** 获取下拉选择中客户/供应商的类型 */
export const getMerchantType = (
  extra: DistributorExtraType | SupplierExtraType,
) => {
  const { source, billSynergy } = extra;
  let type: UserTagType | undefined;
  if (billSynergy) {
    return UserTagType.协同;
  }
  if (source === MerchantSourceTypeEnum.店铺创建) {
    type = UserTagType.店铺;
  }
  return type;
};
