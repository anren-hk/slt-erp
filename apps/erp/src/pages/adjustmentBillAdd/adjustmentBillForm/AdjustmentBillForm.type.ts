import type { AdjustBillBusinessType } from '@/pages/adjustmentBill/AdjustmentBillList.type';
import type { IOption, UploadFile } from '@slt/base-ui';
import type { AdjustmentBillAdjustDetailDTO } from '@slt/services';
import type { Dayjs } from 'dayjs';

export type AdjustmentBillFormProps = {
  type: 'add' | 'edit' | 'detail';
  echoId?: string;
};

export type AdjustmentBillFormValues = {
  /** 单据编号 */
  billNo: string;
  /** 单据日期 */
  billDateTime: Dayjs;
  /** 业务类型 */
  businessType: AdjustBillBusinessType;
  /** 调账对象 */
  customer: IOption;
  /** 业务员id */
  salesMan?: IOption;
  /** 部门id */
  departmentIdList?: string[];
  /** 单据备注 */
  remark?: string;
  /** 调账明细 */
  detailData: AdjustmentBillAdjustDetailDTO[];
  /** 单据附件 */
  billAttachmentList?: UploadFile[];
};
