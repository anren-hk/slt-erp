export interface BasicMatchingRuleListMatchingRuleDTO {
  /** 规则ID */
  id?: number;
  /** 平台类型 */
  platformType?: number;
  /** 平台描述 */
  platformDesc?: string;
  /** 店铺名称 */
  shopName?: string;
  /** 店铺ID */
  shopId?: string;
  /** 匹配设置
   */
  matchingConfig?: string;
}

export type BasicMatchingRuleBatchSaveOrUpdateParams = {
  configList: {
    id?: number;
    shopId?: string;
    matchingConfig?: string;
  }[];
  /**匹配系统商品成功后自动刷新未发货订单 */
  platformMatchingAutoRefresh: boolean;
};
