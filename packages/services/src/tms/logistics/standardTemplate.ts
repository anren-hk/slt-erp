import type { YTRequest } from '@slt/net';
import type {
  LogisticsStandardTemplateDownloadParams,
  LogisticsStandardTemplateDTO,
  LogisticsStandardTemplateListPageQueryParams,
  LogisticsStandardTemplateUpdateParams,
  ChannelPlatformSelectInputDTO,
  LogisticsStandardTemplateSelectInputParams,
  LogisticsStandardTemplateSelectInputDTO,
} from './standardTemplate.interface';

/**面单渠道平台类型枚举 */
export const tmsLogisticsStandardTemplateChannelPlatform = (data?: {
  searchKey?: string;
}): YTRequest<ChannelPlatformSelectInputDTO[]> => {
  return {
    url: '/tms/logistics/standard/template/channel/platform',
    data,
  };
};

/**物流标准模板列表 */
export const tmsLogisticsStandardTemplateListPage = (
  data?: LogisticsStandardTemplateListPageQueryParams,
): YTRequest<LogisticsStandardTemplateDTO> => {
  return {
    url: '/tms/logistics/standard/template/list/page',
    data,
  };
};

/**下载平台标准模版 */
export const tmsLogisticsStandardTemplateDownload = (
  data: LogisticsStandardTemplateDownloadParams,
): YTRequest<any> => {
  return {
    url: '/tms/logistics/standard/template/download',
    data,
  };
};

/**批量更新标准模版*/
export const tmsLogisticsStandardTemplateUpdate = (
  data: LogisticsStandardTemplateUpdateParams,
): YTRequest<boolean> => {
  return {
    url: '/tms/logistics/standard/template/batch/update',
    data,
  };
};

/**标准模版启用/禁用 */
export const tmsLogisticsStandardTemplateEnable = (data: {
  id: string;
  enable: boolean;
}): YTRequest<boolean> => {
  return {
    url: '/tms/logistics/standard/template/enable',
    data,
  };
};

/**物流标准模板下拉框 */
export const tmsLogisticsStandardTemplateSelectInput = (
  data: LogisticsStandardTemplateSelectInputParams,
): YTRequest<LogisticsStandardTemplateSelectInputDTO[]> => {
  return {
    url: '/tms/logistics/standard/template/select/input',
    data,
  };
};
