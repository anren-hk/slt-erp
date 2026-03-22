import type { YTRequest } from '@slt/net';
import type { CheckResultParams } from '@slt/services';
import type { AuthId } from '@slt/base-ui';
import type { BillTypeEnum } from '@slt/utils';
import type { CommonRecord } from '@slt/base-utils';

export type CheckBeforeEditProps = {
  authId?: AuthId;
  /**单据类型 */
  receiptType: BillTypeEnum;
  /**单据id */
  id?: string;
  /** 按钮type */
  buttonType?: 'link' | 'primary' | 'text' | 'default' | 'dashed' | undefined;
  /**编辑前校验的参数 */
  beforeCheckRequestParams?: CommonRecord;
  /**入口展示为按钮 */
  showBtn?: boolean;
  /**是否关闭上一个tab */
  closePreTab?: boolean;
  /**删除前校验接口 */
  beforeCheckRequest: (
    data:
      | {
          id: string;
          checkType: number;
        }
      | any,
  ) => YTRequest<CheckResultParams>;
};
