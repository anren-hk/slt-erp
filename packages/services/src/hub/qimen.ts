import type { YTRequest } from '@slt/net';
import type {
  HubQimenConfigQueryDTO,
  HubQimenConfigSaveParams,
  HubQimenRecordListByPageParams,
  HubQimenRecordListResponse,
} from './qimen.interface';

/** 分页查询奇门调用日志 */
export const hubQimenRecordListByPage = (
  params?: HubQimenRecordListByPageParams,
): YTRequest<HubQimenRecordListResponse> => {
  return {
    url: '/hub/qimen/record/list/by/page',
    data: params,
  };
};

/** 人工处理，标记失败的为已处理 */
export const hubQimenRecordManualHandling = (params?: {
  id: string;
}): YTRequest<boolean> => {
  return {
    url: '/hub/qimen/record/manual/handling',
    data: params,
  };
};

/** 批量标记失败的为已处理 */
export const hubQimenRecordBatchManualHandling = (params?: {
  ids: string;
}): YTRequest<boolean> => {
  return {
    url: '/hub/qimen/record/batch/manual/handling',
    data: params,
  };
};

/**云仓设置-保存奇门配置 */
export const hubQimenConfigSave = (
  data: HubQimenConfigSaveParams,
): YTRequest<boolean> => {
  return {
    url: '/hub/qimen/config/save',
    data,
  };
};

/**云仓设置-查询奇门配置 */
export const hubQimenConfigQuery = (
  confKey: string,
): YTRequest<HubQimenConfigQueryDTO> => {
  return {
    url: `/hub/qimen/config/query/${confKey}`,
    method: 'GET',
  };
};

/**云仓设置-查询奇门配置-所有 */
export const hubQimenConfigList = (): YTRequest<HubQimenConfigQueryDTO[]> => {
  return {
    url: '/hub/qimen/config/list',
    method: 'GET',
  };
};
