import type { CommonTableRequestParams } from '../common.types';

export type FinanceOpeningPayReceivQueryPageParams =
  CommonTableRequestParams & {
    /**
     * 角色id
     */
    charactarId?: string;
    /**
     * 角色id集合
     */
    charactarIdList?: string[];
    /**
     * 角色类型 1:供应商 2:客户 3:物流公司
     */
    charactarType: OpeningPayReceiveCharacterType;
    /**
     * 角色状态
     */
    enable?: boolean;
    /**
     * 租户id
     */
    tenantId?: string;
  };

export type OpeningPayReceiveVO = {
  /**
   * 期初应付/应收款
   */
  accountsReceivPay?: number;
  /**
   * 期初预付/预收款
   */
  advancesReceivPay?: number;
  /**
   * 角色id : 供应商和客户对应base_info_id,物流公司对应用户创建的物流主键id
   */
  charactarId?: string;
  /**
   * 角色名称
   */
  charactarName?: string;
  /**
   * 角色编码
   */
  charactarNo?: string;
  /**
   * 角色状态
   */
  enable?: boolean;
  /**
   * 主键id
   */
  id: string;
};

/* 该enum同时用于期初应收应付的Tabs，如非必要，勿修改枚举之间的顺序 */
export enum OpeningPayReceiveCharacterType {
  '供应商期初应付' = '1',
  '物流公司期初应付' = '3',
  '客户期初应收' = '2',
}

export type FinanceOpeningPayReceivUpdateParams = {
  id: string;
  /**
   * 期初应付/应收款
   */
  accountsReceivPay?: number;
  /**
   * 期初预付/预收款
   */
  advancesReceivPay?: number;
  /**
   * 角色类型
   */
  charactarType: OpeningPayReceiveCharacterType;
};

export type FinanceOpeningPayReceivTotalDataVO = {
  accountsReceivPayTotal: number;
  advancesReceivPaytotal: number;
};

export type FinanceOpeningPayReceivImportParams = {
  fileUrl: string;
  fileName?: string;
  importType: OpeningPayReceiveCharacterType;
};
