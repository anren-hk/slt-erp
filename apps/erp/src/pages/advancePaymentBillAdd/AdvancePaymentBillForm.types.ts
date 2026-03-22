import type { IOption, UploadFile } from '@slt/base-ui';
import type { BillDetailListDTO } from '@slt/services';
import type { Dayjs } from 'dayjs';

export type AdvancePaymentBillFormProps = {
  /** 页面类型 */
  type: 'add' | 'edit' | 'view';
  /** 查询详情id */
  echoId?: string;
  /** 是否为预付款
   * @default false
   */
  isAdvancePayment?: boolean;
};

export type AdvancePaymentBillFormValues = {
  /** 单据编号 */
  billNo: string;
  /** 单据日期 */
  billDateTime: Dayjs;
  /** 供应商/客户 */
  customer: IOption;
  /** 业务员 */
  salesMan?: { key?: string; value: string };
  /** 部门 */
  departmentIdList?: string[];
  /** 备注 */
  remark?: string;
  /** 明细数据 */
  detailData?: BillDetailListDTO[];
  billAttachmentList: UploadFile[];
};
