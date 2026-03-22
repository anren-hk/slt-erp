export type EditModalFormData = {
  characterInfo: string;
  accountsReceivPay?: number;
  advancesReceivPay?: number;
};

export enum ImportBusinessTypeTabView {
  '供应商期初导入' = 1,
  '物流公司期初导入' = 3,
  '客户期初导入' = 2,
}
