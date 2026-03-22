export enum QuerySchemeModule {
  /**订单处理 */
  'orderManagement' = 1,
}

export enum QuerySchemeType {
  '自定义查询方案' = 0,
  '系统查询方案' = 1,
}

export enum TabTypeEnum {
  /**按钮 */
  'button' = 1,
  /**下拉框 */
  'dropdown' = 2,
}

export const commonTips =
  '已存在相同名称的查询方案，是否确认保存并覆盖原有查询方案？';

export enum OperateType {
  create = 1,
  copy = 2,
  share = 3,
}

export const ConfirmTipsData = {
  /**生成查询方案 */
  [OperateType.create]: {
    title: '生成查询方案',
    content: commonTips,
  },
  /**复制查询方案 */
  [OperateType.copy]: {
    title: '复制查询方案',
    content: commonTips,
  },
  /**共享查询方案 */
  [OperateType.share]: {
    title: '共享查询方案',
    content: '已存在相同名称的共享查询方案，是否确认覆盖并共享？',
  },
};

export const QuerySchemeApi = {};
