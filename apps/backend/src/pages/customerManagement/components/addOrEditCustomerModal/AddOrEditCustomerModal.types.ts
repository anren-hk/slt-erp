import type { IOption } from '@slt/base-ui';
import type { BizTableRef } from '@slt/biz-ui';
import type { BossCustomerManagePageVO } from '@slt/services';
import type { RefObject } from 'react';

export type AddOrEditCustomerModalProps = {
  type: 'add' | 'edit' | 'batch';
  modalTitle?: string;
  children: React.ReactNode;
  tableRef?: RefObject<BizTableRef<BossCustomerManagePageVO>>;
  record?: BossCustomerManagePageVO;
  reload?: () => void;
};

export type BusinessUserFormValues = {
  /** 商务经理 */
  businessManagerUser?: IOption;
  /** 商务专员 */
  businessSpecialistUser?: IOption;
  /** 产品运营 */
  productOperationsUser?: IOption;
  /** 技术支持 */
  technicalSupportUser?: IOption;
};

export type AddOrEditCustomerFormValues = BusinessUserFormValues & {
  /** 用户名 */
  loginName?: string;
  /** 公司名称 */
  tenantName?: string;
  /** 客户联系人 */
  contacts?: string;
  /** 手机号 */
  mobile?: string;
  /** 密码 */
  password?: string;
  /** 所属身份 */
  tenantType?: number;
};
