import { KuaiShouForm as KuaiShouFormComponent } from './KuaiShouForm';
import {
  getBasicSettingsConfig,
  getPriceAndStockConfig,
  getServiceFulfillmentConfig,
  getFareTemplateConfig,
  getConfigCommon,
  getKuaiShouFormConfig,
  getKuaiShouModalFormConfig,
} from './getFormConfig';

// 重新导出，使用与原有组件相同的名称
export const KuaiShouForm = KuaiShouFormComponent;

export {
  getBasicSettingsConfig,
  getPriceAndStockConfig,
  getServiceFulfillmentConfig,
  getFareTemplateConfig,
  getConfigCommon,
  getKuaiShouFormConfig,
  getKuaiShouModalFormConfig,
};
