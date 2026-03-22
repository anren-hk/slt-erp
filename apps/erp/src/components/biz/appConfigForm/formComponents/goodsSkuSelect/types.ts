import type { CommonRecord } from '@slt/base-utils';

export type GoodsSkuSelectProps = {
  /**
   * 是否需要树形选择
   * @default false
   */
  needTree?: boolean;
  /** 请求额外参数 */
  extraParams?: CommonRecord;
  /**
   * 是否多选。默认为true（多选）
   * 注意：当为false时，manual
   */
  multiple?: boolean;
};
