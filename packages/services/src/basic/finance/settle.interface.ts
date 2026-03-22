import type { BooleanNumber } from '@slt/utils';

export type FinanceSettleTypeConfigPageQueryParams = {
  pageSize: number;
  page: number;
  labelValue?: string;
  enable?: BooleanNumber;
};

export type FinanceSettleTypeConfigPageQueryDTO = {
  id: number;
  settleConfigNo?: string;
  settleConfigName?: string;
  tenantId?: number;
  createUserId?: number;
  createUserName?: string;
  modifiedUserId?: number;
  modifiedUserName?: string;
  enable: true;
  delete: false;
  gmtCreate?: string;
  gmtModified?: string;
};

/** 结算方式-新增|编辑 */
export type AddOrEditFinanceSettleTypeParams = {
  id?: number;
  settleConfigNo: string;
  settleConfigName: string;
};

export type FinanceSettleAccountPageQueryParams = {
  pageSize: number;
  page: number;
  labelValue?: string;
  enable?: BooleanNumber;
};

export type FinanceSettleAccountDTO = {
  id: string;
  settleAccountNo?: string;
  settleAccountName?: string;
  settleAccountType?: string;
  settleTypeConfigId?: string;
  settleTypeConfigName?: string;
  bankNo?: string;
  bankAccountName?: string;
  bankName?: string;
  tenantId?: number;
  createUserId?: number;
  createUserName?: string;
  modifiedUserId?: number;
  modifiedUserName?: string;
  enable?: boolean;
  delete?: boolean;
  gmtCreate?: string;
  gmtModified?: string;
  /** 是否是默认账户 */
  defaultAccount?: boolean;
};

export type AddOrEditSettleAccountParams = {
  id?: number;
  settleAccountNo: string;
  settleAccountName: string;
  settleAccountType?: string;
  settleTypeConfigId?: string;
  bankNo?: string;
  bankAccountName?: string;
  bankName?: string;
};

export type FinanceSettleOptionDTO = {
  key: string;
  value: string | number;
};

export type FinanceSettleAccountOptionDTO = {
  key: string;
  value: string;
  extra: string;
};
