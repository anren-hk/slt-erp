import type { LoginAccountInfoDTO } from '@slt/services';

export type UserAvatarProps = {
  /** 项目 */
  type: 'erp' | 'backend';
  /** 登录用户信息 */
  loginUserInfo?: LoginAccountInfoDTO;
  /** 退出登录 */
  onLogout: () => void;
  /** 更新用户信息 */
  onUpdate?: (clear?: boolean) => void;
  /** 企业信息跳转 */
  onToEnterpriseInfo?: () => void;
};
