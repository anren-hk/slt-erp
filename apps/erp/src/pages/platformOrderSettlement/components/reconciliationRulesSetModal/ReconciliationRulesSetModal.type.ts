import type { BizTableRef } from '@slt/biz-ui';
import type { PlatformStatementPageDataDTO } from '@slt/services';
import type { RefObject } from 'react';
import { PlatformBillType } from '@/pages/platformOriginalBill/constants';
import type { PlatformTypeEnum } from '@slt/utils';
import type { StrOption } from '@slt/base-ui';

export type ReconciliationRulesSetModalProps = {
  tableRef: RefObject<BizTableRef<PlatformStatementPageDataDTO>>;
};

export type ReconciliationRulesSetModalRef = {
  showModal: () => void;
};

export type ReconciliationRulesFormValues = {
  rules: {
    /** 平台标识 */
    platformBillType?: PlatformBillType;
    /** 销售类型账单项目规则  */
    saleList?: StrOption[];
    /** 售后类型账单项目规则  */
    afterSaleList?: StrOption[];
  }[];
};

export type RulePlatformDTO = {
  name: string;
  platformBillType: PlatformBillType;
  platformType: PlatformTypeEnum;
};

export const platformBillTypeMap: Record<number, string> = {
  [PlatformBillType.淘系账单]: '淘系',
  [PlatformBillType.京东账单]: '京东',
  [PlatformBillType.拼多多账单]: '拼多多',
  [PlatformBillType.抖音账单]: '抖音',
  [PlatformBillType.快手账单]: '快手',
  [PlatformBillType.微信小店账单]: '微信小店',
};
