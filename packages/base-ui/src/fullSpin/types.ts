import type { CSSProperties } from 'react';

export type FullSpinProps = {
  className?: string;
  style?: CSSProperties;
  /** 旋转状态 */
  spinning: boolean;
};
