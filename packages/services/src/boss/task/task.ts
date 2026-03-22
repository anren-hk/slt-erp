import type { YTRequest } from '@slt/net';
import type {
  BossTaskExportParams,
  BossTaskImportListByPageDTO,
  BossTaskImportListByPageParams,
  BossTaskCenterListDTO,
  OtherTaskModuleList,
  TaskCenterPollingData,
  TaskCenterPollingDataItem,
} from './task.type';
import type { TaskManagementType } from '@slt/utils';

export const bossTaskImportListByPage = (
  data?: BossTaskImportListByPageParams,
): YTRequest<{ list: BossTaskImportListByPageDTO[] }> => {
  return {
    url: '/boss/task/import/list/by/page',
    data,
  };
};

/** 下载失败数据 */
export const bossTaskImportGetUrl = (data: {
  taskId: string;
}): YTRequest<any> => {
  return {
    url: `/boss/task/import/get/url/${data.taskId}`,
    method: 'GET',
  };
};

/** 导出 */
export const bossTaskExport = (data: BossTaskExportParams): YTRequest<any> => {
  return {
    url: '/boss/task/export/export',
    data,
  };
};

/***创建异步任务 */
export const bossTaskCreateAsyncTask = (data: {
  taskCode: TaskManagementType;
  condition?: Record<string, any>;
}): YTRequest<TaskCenterPollingDataItem> => {
  return {
    url: '/boss/task/center/create',
    data,
  };
};

//重新执行异步任务
export const bossTaskReExecuteAsyncTask = (data: {
  id: string;
}): YTRequest<TaskCenterPollingDataItem> => {
  return {
    url: '/boss/task/center/retry',
    data,
  };
};

//查看具体某个任务的执行情况
export const bossTaskGetAsyncTaskDetail = (data: {
  id: string;
}): YTRequest<TaskCenterPollingDataItem> => {
  return {
    url: '/boss/task/center/process/or/result',
    data,
  };
};

/***其他异步任务轮询 */
export const bossTaskOtherAsyncPolling =
  (): YTRequest<TaskCenterPollingData> => {
    return {
      url: '/boss/task/center/home/sum',
    };
  };

/***其他异步任务一级菜单获取 */
export const bossTaskOtherAsyncGetModule = (): YTRequest<
  OtherTaskModuleList[]
> => {
  return {
    url: '/boss/task/center/home/other/menu',
  };
};
/**根据菜单获取异步任务 */
export const bossTaskOtherAsyncGetTaskList = (data: {
  id?: string;
}): YTRequest<Partial<BossTaskCenterListDTO>> => {
  return {
    url: '/boss/task/center/home/other/detail',
    data,
  };
};

/***
 * 获取任务细分模块枚举
 */
export const bossTaskGetTitle = (data: {
  moduleCode: TaskManagementType;
}): YTRequest<any> => {
  return {
    url: `/boss/task/center/list/title`,
    data,
  };
};

/***其他任务中心查询 */
export const bossTaskOtherCenterQuery =
  (): YTRequest<BossTaskCenterListDTO> => {
    return {
      url: `/boss/task/center/page/query`,
      method: 'GET',
    };
  };
