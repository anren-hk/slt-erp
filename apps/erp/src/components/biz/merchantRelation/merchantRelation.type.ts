import type { StrOption } from '@slt/base-ui';
import type { BusinessPurposeValue } from '../businessPurpose/types';
import type { BaseTagDTO } from '@slt/biz-ui';
import type { CommonRecord } from '@slt/base-utils';

export type MerchantBankInfoDTO = {
  id?: string;
  /** 前端标识 */
  uuid?: string;
  /** 默认银行 */
  preset?: boolean;
  /** 账户名称 */
  accountName?: string;
  /** 开户银行 */
  openingBank?: string;
  /** 银行账号 */
  bankAccount?: string;
};

export type MailingInfoFormValues = {
  /** 默认寄件/收件信息 */
  preset?: boolean;
  /** 联系人 */
  contactName?: string;
  /** 联系电话 */
  mobile?: string;
  /** 寄件/收件信息-省/市/区/街道 */
  address?: Partial<StrOption>[];
  /** 详细地址 */
  detailAddress?: string;
};

export type AddMerchantFormValues = {
  cooperationDetailList: BusinessPurposeValue;
  contactName: string;
  cooperateStatusDesc: string;
  merchantCustomName: string;
  merchantNo: string;
  merchantShortName: string;
  mobile: string;
  remark: string;
  sales?: StrOption;
  spellCode: string;
  tagList?: BaseTagDTO[];
  addressId?: string[];
  detailAddress?: string;
  lastProxyDelivery?: boolean;
  lastProxyDeliveryDesc?: string;
  /** 寄件信息 */
  sendMailingInfoList?: MailingInfoFormValues[];
  /** 收件信息 */
  receiveMailingInfoList?: MailingInfoFormValues[];
  controlCredit?: boolean;
  totalCreditLimit?: number;
  settlementRule?: number;
  settlementRuleVal?: number;
  merchantSupplierType?: {
    label: string;
    value: number;
  };
  /** 是否开启协同 */
  billSynergy?: boolean;
  /** 是否允许获取账户信息 */
  allowGetAccountInfo?: boolean;
  /** 税号 */
  taxNumber?: string;
  /** 开户银行 */
  openingBank?: string;
  /** 银行账号 */
  bankAccount?: string;
  /** 开户地址 */
  bankAddress?: string[];
  /** 开户详细地址 */
  bankDetailAddress?: string;
  /** 电话 */
  financeMobile?: string;
  /** 银行信息 */
  accountBankList?: MerchantBankInfoDTO[];
};
