/**
 * @Desc: 根据认证状态获取操作类型
 * @param {number} authStatus 认证状态:0 未认证;1 待审核;2 审核不通过;3 已认证
 * @return {string | undefined} 'edit' | 'view' | 'add' | undefined
 */
export const getOperationTypeByAuthStatus = (
  authStatus: number | undefined,
) => {
  if (authStatus === undefined) {
    return;
  }

  switch (authStatus) {
    case 0:
      return 'add';
    case 1:
      return 'view';
    case 2:
      return 'edit';
    case 3:
      return 'view';
    default:
      return 'view';
  }
};
