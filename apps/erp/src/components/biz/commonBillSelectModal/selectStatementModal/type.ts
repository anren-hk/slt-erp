import type { ModalProps } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import type { ResponseDetailData } from '@slt/services';
import type { BillTypeDataValue } from '@slt/utils';

export type SelectStatementModalProps = {
  billTypes: BillTypeDataValue[];
  /** 1、客户 2、供应商 */
  type: number;
  /** 点击确认按钮后需要回传数据的函数 */
  afterOk: (selectedRows: ResponseDetailData[]) => void;
  /** 额外参数 */
  extraParams?: CommonRecord;
  modalProps?: Partial<ModalProps>;
};
