import type { CommonRecord } from '@slt/base-utils';
import type { BizTableRef } from '@slt/biz-ui';
import type { ReqFunc } from '@slt/net-query';
import type {
  PrintingBillVO,
  BillPrintingBillDetailResponse,
  PrintingBillDeliveryRecordVO,
  PrintingBillAddressDetailVO,
} from '@slt/services';
import type { UploadFile } from '@slt/upload-core';
import type { RefObject } from 'react';

/** 印刷单类型：1、申请单  2、通知单 */
export type PrintingSheetType = 1 | 2;

export type UseOperationOptions = {
  /** 印刷单类型：1、申请单  2、通知单 */
  type: PrintingSheetType;
  tableRef: RefObject<BizTableRef<PrintingBillVO>>;
};

export type CommonSheetProps = {
  /** 印刷单类型：1、申请单  2、通知单 */
  sheetType: PrintingSheetType;
};

export type ToolBarLeftProps = {
  /** 印刷单类型：1、申请单  2、通知单 */
  sheetType: PrintingSheetType;
  tableRef: RefObject<BizTableRef<PrintingBillVO>>;
};

export type BottomViewProps = {
  /** 印刷单类型：1、申请单  2、通知单 */
  sheetType: PrintingSheetType;
  tableRef: RefObject<BizTableRef<PrintingBillVO>>;
  selectedRow?: PrintingBillVO;
  tabsData?: BillPrintingBillDetailResponse;
};

/** 印刷通知单，单据状态 */
export enum NotifyBillStatusType {
  '已关闭' = 8,
  '已拒绝' = 7,
  '待接单' = 5,
  '已接单' = 6,
}

/** 印刷申请单，单据状态 */
export enum ApplyBillStatusType {
  '草稿' = 1,
  '已关闭' = 8,
  '已拒绝' = 7,
  '待接单' = 5,
  '已接单' = 6,
}

/** 报价状态 */
export enum QuoteStatusType {
  '未报价' = 1,
  '待确认报价' = 2,
  '已确认报价' = 3,
}

/** 发货状态 */
export enum DeliveryStatusType {
  '未发货' = 1,
  '部分发货' = 2,
  '全部发货' = 3,
}

/** 收货状态 */
export enum ReceiptStatusType {
  '未收货' = 7,
  '部分收货' = 3,
  '全部收货' = 4,
}

/** 删除提示弹窗 */
export type DeleteModalProps = {
  /** 接口请求参数 */
  params: { id: string };
  /** 删除后需要执行的操作 */
  cb?: () => void;
  /** 印刷单类型：1、申请单  2、通知单 */
  type: PrintingSheetType;
};

/** 关闭单据弹窗 */
export type CloseApplyModalProps = {
  record: PrintingBillVO;
  /** 关闭后需要执行的操作 */
  cb?: () => void;
  isBtn?: boolean;
};

/** 确认收货弹窗 */
export type ConfirmReceiptProps = CloseApplyModalProps;

/** 批量确认弹窗 */
export type BatchConfirmModalProps = {
  /** 需要操作的数据 */
  record?: PrintingBillVO;
  tableRef?: RefObject<BizTableRef<PrintingBillVO>>;
  /** 关闭后需要执行的操作 */
  cb?: () => void;
  isBtn?: boolean;
};

/** 报价弹窗 */
export type QuotationModalProps = {
  /** 获取最新报价所需单据id */
  billId?: string;
  /** 需要操作的数据 */
  record: PrintingBillVO;
  /** 关闭后需要执行的操作 */
  cb?: () => void;
  isBtn?: boolean;
};

/** 样书发货弹窗 */
export type SampleSendModalProps = QuotationModalProps;

/** 发货弹窗 */
export type ShippingModalProps = QuotationModalProps;

export type FileInfoViewProps = {
  /** 文件列表 */
  fileList: UploadFile[];
  /** 操作类型，默认为edit（可删除） */
  actionType?: 'view' | 'edit';
};

export type AttachmentFormItemProps = {
  id?: string;
  value?: UploadFile[];
  onChange?: (value: UploadFile[]) => void;
};

/** 收货地址选择格式 */
export type AddressOptionType = {
  label: string;
  value: PrintingBillAddressDetailVO;
};
