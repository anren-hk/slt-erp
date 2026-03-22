import type { NewFormInstance } from '@slt/base-ui';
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

export type NotifySheetDetailProps = {
  id?: string;
  /** 查看需要判断收货等状态 */
  record?: PrintingBillVO;
  /** 单据详情数据 */
  detailData?: PrintingBillCreateRequest;
};

export type GoodDetailProps = {
  id?: string;
  value?: BasicGoodsPageSkuDTO;
  onChange?: (value: BasicGoodsPageSkuDTO) => void;
};

export type PrintingDemandProps = {
  rootForm: NewFormInstance<PrintingBillCreateRequest>;
};

export type PrintingInfoProps = {
  id?: string;
  value?: PrintingPackageInfoRequest[];
  onChange?: (value: PrintingPackageInfoRequest[]) => void;
};

export type PrintingCraftProps = {
  id?: string;
  value?: PrintingPackageCraftRequest[];
  onChange?: (value: PrintingPackageCraftRequest[]) => void;
};

export type DeliveryAddressProps = {
  id?: string;
  value?: PrintingBillReceiveAddressDetailRequest[];
  onChange?: (value: PrintingBillReceiveAddressDetailRequest[]) => void;
};

export type BillAttachmentProps = {
  id?: string;
  value?: UploadFile[];
  onChange?: (value: UploadFile[]) => void;
};

export type DetailOperationBtnsProps = {
  detailData?: PrintingBillVO;
  id?: string;
};
