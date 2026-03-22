import { UserType } from '@slt/utils';

/** 所属身份 */
export const tenantTypeOptions = [
  { label: '供应商', value: UserType['供应商'] },
  { label: '分销商', value: UserType['客户'] },
  { label: '两者皆是', value: UserType['两者皆是'] },
];
