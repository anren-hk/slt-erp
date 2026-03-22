import { message } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';

/**
 * 批量更新提示
 */
export const batchMessageTips = (data: CommonRecord) => {
  const { _msg, failCount, successCount } = data;
  /** 全是失败 */
  if (failCount && !successCount) {
    message.error(_msg);
    return;
  }

  /** 全是成功 */
  if (!failCount && successCount) {
    message.success(_msg);
    return;
  }

  /** 有成功，有失败 */
  message.warning(_msg);
};
