import type { YTRequest } from '@slt/net';
import type {
  LogisticsTemplatePrintConfig,
  LogisticsTemplatePrintConfigSaveParams,
} from './template.interface';

/**物流模板-更新商品明细配置 */
export const tmsLogisticsTemplatePrintConfigSave = (
  data?: LogisticsTemplatePrintConfigSaveParams,
): YTRequest<boolean> => {
  return {
    url: '/tms/logistics/template/print/config/save',
    data,
  };
};

/**物流模板-获取商品明细配置 */
export const tmsLogisticsTemplatePrintConfig = (
  printType?: number,
): YTRequest<LogisticsTemplatePrintConfig> => {
  return {
    url: `/tms/logistics/template/print/config/${printType}`,
    method: 'GET',
  };
};
