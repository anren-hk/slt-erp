import { createCtx } from '@slt/utils';

export interface SystemConfigurationContext {
  /**
   * 是否显示保存按钮，免密登录的账户不显示
   */
  showSaveBtn: boolean;
}

const [useSystemConfigurationContext, SystemConfigurationContextProvider] =
  createCtx<SystemConfigurationContext>();

export { useSystemConfigurationContext, SystemConfigurationContextProvider };
