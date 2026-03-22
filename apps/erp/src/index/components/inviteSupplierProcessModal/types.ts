import type { BaseTagDTO } from '@/components/biz';

export type InviteSupplierProcessModalFormValues = {
  merchantCustomName: string;
  merchantNo: string;
  tagList: BaseTagDTO[];
  sales: Sales;
  distributorLevel: string;
  lastProxyDelivery: boolean;
  remark: string;
};

interface Sales {
  label: string;
  value: string;
  key: string;
}

export type EchoFormValues = {
  cooperationRelationId: number;
  businessPurpose: number;
  businessPurposeDesc: string;
  saleId: string;
  saleName: string;
  distributorTenantId: number;
  distributorTenantName: string;
};
