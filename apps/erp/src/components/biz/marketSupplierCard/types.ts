import type { CommonRecord } from '@slt/base-utils';
import type { BmsDistributionMallSearchVO } from '@slt/services';
import type { CSSProperties } from 'react';

export type MarketSupplierCardProps = {
  style?: CSSProperties;
  record: BmsDistributionMallSearchVO;
  selectedSuppliers?: Array<BmsDistributionMallSearchVO>;
  /** 是否是自己的卡片 */
  isSelf?: boolean;
  /** 选择/反选（不传则不可选中） */
  onSelect?: (
    items: Array<BmsDistributionMallSearchVO>,
    checked: boolean,
  ) => void;
  /** 收藏/取消收藏 */
  onStar: (record: BmsDistributionMallSearchVO) => void | Promise<void>;
  /** 确认发起合作申请 */
  onConfirmCooperation: (
    record: BmsDistributionMallSearchVO,
    params: CommonRecord,
  ) => Promise<boolean>;
};
