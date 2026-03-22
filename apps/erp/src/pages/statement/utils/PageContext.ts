import type { CommonRecord } from '@slt/base-utils';
import type { BizTableRef } from '@slt/biz-ui';
import type {
  GoodsReceivableStatisticsVO,
  StatementDetailBillInfoVO,
} from '@slt/services';
import { createCtx } from '@slt/utils';

export interface StatementDetailContext {
  /** 对账单id */
  billId: string;
  /** 单据详情信息 */
  billInfoData?: StatementDetailBillInfoVO;
  /** 导出是否包含收货信息 */
  containReceiverInfo: number;
  /** 刷新账单信息 */
  reload?: () => Promise<void>;
  /** 设置激活tab */
  setActiveKey: React.Dispatch<React.SetStateAction<string>>;
  /** 商品应收的表头统计信息 */
  goodsHeaderStatisticsData?: GoodsReceivableStatisticsVO;
  /** 获取商品应收的表头统计信息 */
  getGoodsHeaderStatistics: () => void;
  /** 用于挂载刷新方法需要刷新的tableRef */
  refreshTableRef: React.MutableRefObject<React.MutableRefObject<BizTableRef<CommonRecord> | null> | null>;
  /** 检测对账单是否被删除 */
  handleCheckRemove: () => Promise<boolean>;
}

const [
  useStatementDetailContextContext,
  StatementDetailContextContextProvider,
] = createCtx<StatementDetailContext>();

export {
  useStatementDetailContextContext,
  StatementDetailContextContextProvider,
};
