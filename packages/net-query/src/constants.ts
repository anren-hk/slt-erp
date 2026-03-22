import type { NetQueryDataType } from './types/common';

/** 未请求到数据的失败返回 */
export const commonFailureRes = Object.freeze<NetQueryDataType<undefined>>({
  success: false,
  data: undefined,
  code: undefined,
  message: undefined,
});
