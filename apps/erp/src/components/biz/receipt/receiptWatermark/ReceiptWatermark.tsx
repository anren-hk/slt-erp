import { IconFont } from '@slt/base-ui';
import { getBillStatusIconType } from '@slt/utils';
import clsx from 'clsx';
import { useMemo } from 'react';

type Props = {
  /** 水印图标className */
  className?: string;
  /** 水印离页面顶部距离
   * @default 42
   */
  topSize?: number;
  /** 水印离页面右侧距离
   * @default 42
   */
  rightSize?: number;
  /** 水印icon大小
   * @default 120
   */
  textSize?: number;
  /** 是否展示水印 */
  showWatermark: boolean;
  /** 单据状态 */
  billStatus?: number;
  /** 业务场景
   * common-通用bill单据
   * finance-财务单据(收款单,付款单,预收款单,预付款单)
   * dockingCloudWH-接入云仓的bill单据(采购订单,采购退货单,调拨出库,调拨入库)
   * statement-对账单
   */
  sceneType?: 'common' | 'finance' | 'dockingCloudWH' | 'statement';
};

/** 水印定位偏移量 默认42 */
const DEFAULT_OFFSET = 42;
/** 水印大小 默认120 */
const DEFAULT_FONT_SIZE = 120;

/** 单据详情页水印 */
export const ReceiptWatermark = (props: Props) => {
  const {
    showWatermark,
    sceneType = 'common',
    billStatus,
    className,
    topSize = DEFAULT_OFFSET,
    rightSize = DEFAULT_OFFSET,
    textSize = DEFAULT_FONT_SIZE,
  } = props;

  const iconType = useMemo(
    () => getBillStatusIconType(sceneType, billStatus),
    [billStatus, sceneType],
  );

  return showWatermark ? (
    <IconFont
      className={clsx(
        'pointer-events-none absolute z-[100] opacity-80',
        className,
      )}
      style={{ top: topSize, right: rightSize, fontSize: textSize }}
      type={iconType}
    />
  ) : null;
};
