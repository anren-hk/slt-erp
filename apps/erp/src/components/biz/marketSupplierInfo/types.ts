import type { DistributionMallVO } from '@slt/services';
import type { CSSProperties } from 'react';

export type MarketSupplierInfoProps = {
  className?: string;
  style?: CSSProperties;
  data?: DistributionMallVO;
  /** 是否显示浏览分销商城按扭 */
  canViewMall?: boolean;
  onConfirmCooperation?: (success: boolean) => void;
};
