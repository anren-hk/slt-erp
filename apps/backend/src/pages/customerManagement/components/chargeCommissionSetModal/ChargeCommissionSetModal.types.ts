import type { BizTableRef } from '@slt/biz-ui';
import type { BossCustomerManagePageVO } from '@slt/services';

export enum ChargeCommissionBizType {
  '供销' = 1,
  '分销' = 2,
  '自营' = 3,
}

export type ChargeCommissionSetFormValues = {
  /** 开启抽佣设置 */
  settingEnable: boolean;
  /** 抽佣扣点业务 */
  bizTypeList?: ChargeCommissionBizType[];
  /** 分销业务扣点 */
  disPoints?: number;
  /** 供销业务扣点 */
  supplierPoints?: number;
  /** 自营业务扣点 */
  selfPoints?: number;
};

export type ChargeCommissionSetModalProps = {
  /** 是否是批量设置
   * @default false
   */
  batchOperate?: boolean;
  tableRef?: React.RefObject<BizTableRef<BossCustomerManagePageVO>>;
  record?: BossCustomerManagePageVO;
  reload?: () => void;
};
