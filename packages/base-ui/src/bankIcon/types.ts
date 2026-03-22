import type { IconFontProps } from '@ant-design/icons/lib/components/IconFont';

export const bankIconMap: Record<string, string> = {
  /** 中国农业银行 */
  ABC: 'icon-ABC',
  /** 中国银行 */
  BOC: 'icon-BOC',
  /** 渤海银行 */
  BOHAIB: 'icon-BOHAIB',
  /** 建设银行 */
  CCB: 'icon-CCB',
  /** 中国光大银行 */
  CEB: 'icon-yinhang-guangdayinhang2',
  /** 兴业银行 */
  CIB: 'icon-CIB',
  /** 中信银行 */
  CITIC: 'icon-CITIC',
  /** 招商银行 */
  CMB: 'icon-CMB',
  /** 中国民生银行 */
  CMBC: 'icon-CMBC',
  /** 交通银行 */
  COMM: 'icon-COMM',
  /** 恒丰银行 */
  EGBANK: 'icon-EGBANK',
  /** 广发银行 */
  GDB: 'icon-GDB',
  /** 华夏银行 */
  HXB: 'icon-HXB',
  /** 中国工商银行 */
  ICBC: 'icon-ICBC',
  /** 中国邮政储蓄银行 */
  PSBC: 'icon-PSBC',
  /** 中国平安 */
  SPABANK: 'icon-SPABANK',
  /** 上海浦东发展银行 */
  SPDB: 'icon-SPDB',
  /** 浙商银行 */
  zheshang: 'icon-zheshang',
  /** 默认银行图标 */
  Moren: 'icon-moren',
};

export type BankIconProps = {
  /** 银行图标类型 */
  type?: string;
  /** 图标大小
   * @default 20
   */
  size?: number;
} & Omit<IconFontProps, 'type'>;
