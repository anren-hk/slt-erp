import type { BizTableRef } from '@slt/biz-ui';
import type { StatementListVO } from '@slt/services';
import type { MutableRefObject, RefObject } from 'react';
import type { CommonRecord } from '@slt/base-utils';
import type { UploadFile } from '@slt/base-ui';
import type { BillTypeDataValue } from '@slt/utils';

/** 对账单类型：1、客户，2、供应商 */
export type StatementType = 1 | 2;

/** 对账单信息类型：1、详情，2、分享 */
export type StatementInfoType = 1 | 2;

export type StatementListProps = {
  type: StatementType;
};

export type ToolBarLeftProps = {
  type: StatementType;
  tableRef: RefObject<BizTableRef<StatementListVO>>;
};

export type InfoToolBarLeftProps<
  T extends CommonRecord,
  P extends CommonRecord,
> = {
  activeKey?: 'billDetail' | 'goodDetail' | 'other';
  /** 请求参数 */
  queryParams?: P;
  /** 对账单信息类型：1、详情，2、分享 */
  infoType: StatementInfoType;
  type: StatementType;
  tableRef: MutableRefObject<BizTableRef<T> | null>;
  billTypes: BillTypeDataValue[];
  /**
   * 是否展示删除
   * @default true
   */
  needDelete?: boolean;
  /** 获取表头统计数据 */
  getHeaderStatistics?: () => void;
  showBatch?: boolean;
  showTag?: boolean;
  showDetailRemark?: boolean;
  showBillRemark?: boolean;
};

export type StatementInfoProps = {
  /** 对账单类型：1、客户，2、供应商 */
  type: StatementType;
  /** 对账单信息类型：1、详情，2、分享 */
  infoType: StatementInfoType;
};

/** 对账单收款状态 */
export enum StatementCollectionStatusType {
  '未收款' = 1,
  '部分收款' = 2,
  '已收款' = 3,
}

/** 对账单付款状态 */
export enum StatementPaymentStatusType {
  '未付款' = 1,
  '部分付款' = 2,
  '已付款' = 3,
}

export type TimeSetModalProps = {
  type: StatementType;
  selectedIds?: string[];
  getSelectedRows?: () => StatementListVO[] | undefined;
  /** 关闭后需要执行的操作 */
  cb?: () => void;
};

export type BillRemarkModalProps = {
  /** 对账单类型：1、客户，2、供应商 */
  type: StatementType;
  selectedId: string;
  /** 关闭后需要执行的操作 */
  cb?: () => void;
};

export type UploadInvoiceModalProps = {
  /** 是否需要图标上传的trigger */
  needIconTrigger?: boolean;
  /** 自定义上传trigger的内容，只在needIconTrigger才有用 */
  customTriggerContent?: React.ReactNode;
  type: StatementType;
  initialValues?: {
    /** 发票单号 */
    invoiceNo?: string;
    /** 发票附件 */
    invoiceAttachmentList?: UploadFile[];
  };
  selectedId: string;
  /** 关闭后需要执行的操作 */
  cb?: () => void;
};

export enum ShareConfigTypeEnum {
  '分享' = 1,
  '下载' = 2,
}

export type ShareConfigModalProps = {
  /** 1、分享 2、下载 */
  configType?: ShareConfigTypeEnum;
  modalVisible: boolean;
  setModalVisible: React.Dispatch<React.SetStateAction<boolean>>;
  /** 关闭后需要执行的操作 */
  cb: (containReceiverInfo: number) => Promise<void>;
  title?: string;
};

export type ShareModalProps = {
  id: string;
  type: StatementType;
  /**
   * trigger是否需要为按钮
   * @default false
   */
  needTriggerBtn?: boolean;
};

export type GoodTabCommonProps = {
  type: StatementType;
  /** 对账单信息类型：1、详情，2、分享 */
  infoType: StatementInfoType;
  /** 获取表头统计数据 */
  getHeaderStatistics?: () => void;
};

/** 对账单下载状态 */
export enum StatementDownloadStatus {
  /** 开始下载 */
  PROCESSING = 0,
  /** 下载完成 */
  COMPLETED = 1,
  /** 下载失败 */
  FAILED = 2,
}

/** 对账单类型：1、客户，2、供应商 */
export enum StatementTypeEnum {
  '客户' = 1,
  '供应商' = 2,
}

/** 对账单信息类型：1、详情，2、分享 */
export enum StatementInfoTypeEnum {
  '详情' = 1,
  '分享' = 2,
}

export enum ContainReceiverInfoValue {
  /** 不包含收货信息 */
  '不包含收货信息' = 0,
  /** 包含收货信息 */
  '包含收货信息' = 1,
}
