import type {
  AfterSaleOrderCreateUpdateDetailRequest,
  BasicSaleBillDetailDTO,
  AfterSaleAttachmentDetailGroupVO,
} from '@slt/services';
import { AfterSalesBusinessType } from '@slt/utils';
import { type AddressCascaderRef } from '@slt/biz-ui';
import {
  type OrderBillBusinessType,
  AfterSalesDetailBusinessType,
} from '@slt/utils';
import type { ReceiverInfoSelectOptions } from './constants';
export type OutWarehouseInfoProps = {
  type: string;
  id?: string;
};

export enum AfterSalePublishErpStatus {
  未推送 = 0,
  已推送 = 1,
}

export type BottomViewProps = {
  /**销售出库单id */
  billId?: string;
  /**供应商名称 */
  supplierName?: string;
};

export type ReceiptDetailProps = {
  /**销售出库单id */
  billId?: string;
  /**供应商名称 */
  supplierName?: string;
};

/**商品信息价格明细数据 */
export type SaleBillDetailDTO = BasicSaleBillDetailDTO & {
  uid: string;
  /**是否是子商品 */
  isChild?: boolean;
  /**子商品展开/收起 */
  expand?: boolean;
  [key: string]: any;
};
export const AfterSalesBusinessTypeColor: {
  [key in AfterSalesBusinessType]: string;
} = {
  [AfterSalesBusinessType.退货]: 'orange',
  [AfterSalesBusinessType.换货]: 'yellow',
  [AfterSalesBusinessType.退款]: 'purple',
  [AfterSalesBusinessType.补发]: 'green',
  [AfterSalesBusinessType.拒收退货]: 'magenta',
};

export const AfterSalesDetailBusinessTypeColor: {
  [key in AfterSalesDetailBusinessType]: string;
} = {
  [AfterSalesDetailBusinessType.退货]: 'orange',
  [AfterSalesDetailBusinessType.换货]: 'yellow',
  [AfterSalesDetailBusinessType.退款]: 'purple',
  [AfterSalesDetailBusinessType.补发]: 'green',
};

export const AfterSalesBusinessTypeLabels: {
  [key in AfterSalesBusinessType]: string;
} = {
  [AfterSalesBusinessType.退货]: '退货',
  [AfterSalesBusinessType.换货]: '换货',
  [AfterSalesBusinessType.补发]: '补发',
  [AfterSalesBusinessType.退款]: '退款',
  [AfterSalesBusinessType.拒收退货]: '拒收退货',
};

export enum QueryAfterSaleBillSetting {
  '系统销售订单' = 1,
  '原始订单' = 2,
  '售后订单' = 3,
  '售后订单备注旗帜' = 4,
}
export interface DeliveryAddress {
  addressId: ({
    label?: string;
    value?: string;
    key?: string | number;
  } | null)[];
  receiverAddress?: string;
  [key: string]: any;
}

export interface SaleOrderItem {
  id?: string;
  warehouseId?: string;
  warehouseName?: string;

  qiMenSupplierFlag?: boolean;
  [key: string]: any;
}

export interface AfterSaleFormType {
  saleOrderId: string;
  qiMenSupplierFlag?: boolean;
  saleReturnOrderDetailRequests: AfterSaleOrderCreateUpdateDetailRequest[] | [];
  afterSaleType: AfterSalesBusinessType;
  refundPostAmount: number;
  logisticsNo?: string;
  amount: number;
  receiverName: string;
  receiverMobile?: string;
  deliveryAddress?: DeliveryAddress;
  addressCascaderRef: AddressCascaderRef;
  returnLogisticsName?: { label?: string; value?: string } | null;
  oaid: string;
  returnLogisticsNo: string | Record<string, any>;
  logisticsId?: string;
  logisticsName?: string;
  remark: AfterSaleAttachmentDetailGroupVO;
  refundReason: {
    label?: string;
    value?: string;
    key?: string | number;
  } | null;

  receiverInfo: string;
  refundWarehouseId: string | Record<string, any>;
  lastAddressId: string | number;
  province: {
    label?: string;
    value?: string;
    key?: string | number;
  } | null;
  city: {
    label?: string;
    value?: string;
    key?: string | number;
  } | null;
  area?: {
    label?: string;
    value?: string;
    key?: string | number;
  } | null;
  town: {
    label?: string;
    value?: string;
    key?: string | number;
  } | null;
  receiverInfoExtJson: {
    [key: string]: any;
  };
  saleOrderDetailRequestList: AfterSaleOrderCreateUpdateDetailRequest[] | [];
  receiverAddress: any;
  shopLogoUrl: string;
  businessType: OrderBillBusinessType;
  id?: string;
  refundWarehouseName?: string;
  warehouseId?: string;
  warehouseName?: string;
  supplierDistributionRemark?: AfterSaleAttachmentDetailGroupVO;
  buyerCompensateAmount?: number;

  sellerCompensateAmount?: number;
  buyerCompensateProjectId?: string;
  sellerCompensateProjectId?: string;
  buyerCompensateProjectName?: string;
  sellerCompensateProjectName?: string;
  supplierId?: string;
  shopId?: string;
  distributorId?: string;
  [property: string]: any;
}

export enum AfterSaleBillStatusEnum {
  WaitAudit = 1,
  /***已审核 */
  HasAudit = 2,
  /**已取消 */
  Cancel = 3,
}

export enum AfterSaleSubmitSupplierEnum {
  未提交 = 0,
  已提交 = 1,
}

//售后退货状态枚举，
export enum AfterSalesReturnedStatus {
  /** 无需退货*/
  NoRefundRequired = 1,
  /**卖家未收货 */
  SellerNotGoods = 2,
  /***卖家已收货 */
  SellerHasReceiveGoods = 3,
  /***全部收货 */
  SellerAllReceived = 4,
  /***部分收货 */
  SellerPartReceived = 5,
}
