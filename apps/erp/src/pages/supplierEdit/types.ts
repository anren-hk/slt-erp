import type { BusinessPurposeValue } from '@/components/biz';

export interface SupplierMerchantDetailDTO {
  id: string;
  supplierTenantId: string;
  supplierTenantName: string;
  cooperateStatus: number;
  cooperateStatusDesc: string;
  lastProxyDelivery: boolean;
  merchantBaseInfo: MerchantBaseInfo;
  tagList: any[];
  cooperationDetailList: BusinessPurposeValue[];
}

interface MerchantBaseInfo {
  merchantCustomName: string;
  merchantNo: string;
  merchantShortName: string;
  spellCode: string;
  saleId: number;
  saleName: string;
  source: number;
  sourceDesc: string;
  remark: string;
  enable: boolean;
}
