/** 验货状态 */
export enum InspectStatus {
  '未开始' = 'unStart',
  '验货中' = 'scanning',
  '已完成' = 'finished',
  '失败' = 'failed',
}

export const statusColorClass = {
  [InspectStatus['未开始']]: 'border-primary-border bg-primary-bg text-primary',
  [InspectStatus['验货中']]: 'border-primary-border bg-primary-bg text-primary',
  [InspectStatus['已完成']]: 'border-success-border bg-success-bg text-success',
  [InspectStatus['失败']]: 'border-error-border-hover bg-error-bg text-red',
};

export const initInputDisabled = {
  // 物流单号输入框初始不禁用
  logisticsNo: false,
  // 商品条形码输入框初始禁用
  skuCode: true,
};

export const INSPECT_GOODS_AUDIO_ID = 'inspect_goods_prompt_audio';
