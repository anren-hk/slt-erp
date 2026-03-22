import type { YTRequest } from '@slt/net';

/** 费用单导入 */
export const expenseAndOtherIncomeBillImportExpense = (data: {
  fileUrl: string;
  fileName: string;
}): YTRequest<boolean> => {
  return {
    url: '/stock/expense/and/other/income/bill/import/expense',
    data,
  };
};
