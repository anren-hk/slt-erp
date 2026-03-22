import {
  basicTagCustomerManageUpdateTags,
  distributorMerchantBatchAddTag,
  distributorMerchantBatchDelTag,
  supplierMerchantBatchAddTag,
  supplierMerchantBatchDelTag,
} from '@slt/services';
import { SelectTagModalUseCase } from './types';

export const getMerchantBatchTagRequest = (useCase?: SelectTagModalUseCase) => {
  const requestMap = {
    [SelectTagModalUseCase['客户']]: {
      setTag: distributorMerchantBatchAddTag,
      clearTag: distributorMerchantBatchDelTag,
    },
    [SelectTagModalUseCase['供应商']]: {
      setTag: supplierMerchantBatchAddTag,
      clearTag: supplierMerchantBatchDelTag,
    },
    [SelectTagModalUseCase['租户']]: {
      setTag: basicTagCustomerManageUpdateTags,
      clearTag: basicTagCustomerManageUpdateTags,
    },
  };

  return useCase
    ? requestMap[useCase]
    : {
        setTag: null,
        clearTag: null,
      };
};
