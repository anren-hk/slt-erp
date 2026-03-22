import type { RowSelectionType } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import type { ReactElement } from 'react';
import type { BizTableProps } from '@slt/biz-ui';
import type { GoodsSkuDistributionType } from '../addGoodsModal/constants';

export type AddPlatformInfoModalProps = {
  /** 弹窗标题 */
  title: string;
  tableId: string;
  selectionType: RowSelectionType;
  toolbar?: BizTableProps<CommonRecord, CommonRecord>['toolbar'];
  trigger: (onClick: () => void) => ReactElement;
  /** 处理回显数据 */
  echoData?: () => Promise<Array<CommonRecord>> | Array<CommonRecord>;
  onCancel?: () => void;
  /** 选择完成 */
  onOk: (newVal: Array<CommonRecord>) => void | Promise<void>;
  /** 支持选择的分销类型 */
  distributionTypes?: Array<GoodsSkuDistributionType>;
  /** 初始类型 */
  initialDistributionType?: GoodsSkuDistributionType;
};
