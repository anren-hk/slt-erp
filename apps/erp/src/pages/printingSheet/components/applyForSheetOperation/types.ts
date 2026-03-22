import type { EditableTableRef, NewFormInstance } from '@slt/base-ui';
import type { UploadFile } from '@slt/upload-core';
import type {
  BasicGoodsPageSkuDTO,
  PrintingBillCreateRequest,
  PrintingBillVO,
  PrintingPackageInfoRequest,
  PrintingPackageCraftRequest,
  PrintingBillReceiveAddressDetailRequest,
} from '@slt/services';

/** 操作类型，1、新增 2、编辑 3、查看 */
export type OperationTypes = 1 | 2 | 3;

export type ApplyForSheetOperationProps = {
  id?: string;
  /** 操作类型，1、新增 2、编辑 3、查看  */
  type: OperationTypes;
  /** 查看需要判断收货等状态 */
  record?: PrintingBillVO;
  /** 单据详情数据 */
  detailData?: PrintingBillVO;
};

export type GoodDetailProps = {
  id?: string;
  value?: BasicGoodsPageSkuDTO;
  onChange?: (value: BasicGoodsPageSkuDTO) => void;
  goodsDetailRef: React.RefObject<EditableTableRef>;
  type: OperationTypes;
};

export type PrintingDemandProps = {
  rootForm: NewFormInstance<PrintingBillCreateRequest>;
  /** 操作类型，1、新增 2、编辑 3、查看  */
  type: OperationTypes;
};

export type PrintingInfoProps = {
  id?: string;
  value?: PrintingPackageInfoRequest[];
  onChange?: (value: PrintingPackageInfoRequest[]) => void;
  printingInfoRef: React.RefObject<EditableTableRef>;
  type: OperationTypes;
};

export type PrintingCraftProps = {
  id?: string;
  value?: PrintingPackageCraftRequest[];
  onChange?: (value: PrintingPackageCraftRequest[]) => void;
  printingCraftRef: React.RefObject<EditableTableRef>;
  type: OperationTypes;
};

export type DeliveryAddressProps = {
  id?: string;
  value?: PrintingBillReceiveAddressDetailRequest[];
  onChange?: (value: PrintingBillReceiveAddressDetailRequest[]) => void;
  deliveryAddressRef: React.RefObject<EditableTableRef>;
  type: OperationTypes;
};

export type BillAttachmentProps = {
  id?: string;
  /** 操作类型，1、新增 2、编辑 3、查看  */
  type: OperationTypes;
  value?: UploadFile[];
  onChange?: (value: UploadFile[]) => void;
};

export type DetailOperationBtnsProps = {
  record?: PrintingBillVO;
  detailData?: PrintingBillVO;
};
