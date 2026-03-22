import type { YTRequest } from '@slt/net';
import type { BillBusinessType, BillTypeEnum } from '@slt/utils';

/** 新增预付款单、预收款单获取编号  */
export const basicBillNoGeneratorGen = (
  businessType: string | number,
): YTRequest<{
  billNo: string;
  billType: BillTypeEnum;
  billTypeText: string;
  businessType: BillBusinessType;
  businessTypeName: string;
}> => {
  return {
    method: 'GET',
    url: `/basic/bill/no/generator/gen/${businessType}`,
  };
};
