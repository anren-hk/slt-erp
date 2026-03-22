import type { TableColumnType } from '@slt/base-ui';
import type { PurchaseBillDetailDTO } from '@/pages/inWarehouseManagement/types';

/**
 * 明细组件属性接口
 */
export interface ReceiptDetailProps {
  /**
   * 展开列配置
   */
  expandColumn?: TableColumnType<PurchaseBillDetailDTO>;
  /**
   * 业务单据ID
   */
  businessId: string;
}
