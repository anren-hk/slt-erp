import type { YTRequest } from '@slt/net';
import type {
  DataMigrationListByPageParams,
  DataMigrationUserInfoDto,
  DataMigrationListByPageDTO,
  DataMigrationStartMigrationParams,
  DataMigrationCheckTaskResponse,
  DataMigrationStartMigrationResponse,
} from './dataMigration.interface';

/** --------------------数据迁移---------------------- */
/** 检查租户是否有正在执行的迁移任务 */
export const basicCheckMigrationTask = (
  data?: DataMigrationUserInfoDto,
): YTRequest<DataMigrationCheckTaskResponse> => {
  return {
    url: '/basic/data/login/old/check',
    data,
  };
};

/***获取迁移数据模块列表 */
export const basicGetMigrationModuleList = (
  data?: DataMigrationListByPageParams,
): YTRequest<Record<string, string>> => {
  return {
    url: '/basic/data/types',
    data,
    method: 'GET',
  };
};

/***开始进行数据迁移 */
export const basicStartMigration = (
  data: DataMigrationStartMigrationParams,
): YTRequest<DataMigrationStartMigrationResponse> => {
  return {
    url: '/basic/data/upgrade',
    data,
  };
};

/***获取当前正在迁移的数据列表 */
export const basicGetMigrationList = (
  data?: DataMigrationListByPageParams,
): YTRequest<DataMigrationListByPageDTO> => {
  return {
    url: '/basic/data/list/by/page',
    data,
  };
};

/***获取迁移失败列表 */
export const basicGetMigrationFailedList = (
  data: DataMigrationListByPageParams,
): YTRequest<DataMigrationListByPageDTO> => {
  return {
    url: '/basic/data/list/detail/page',
    data,
  };
};

/***轮询结果 */
export const basicDMigrationPollingResult = (): YTRequest<1 | 2 | 3 | 4> => {
  return {
    url: '/basic/data/task/status',
    method: 'GET',
  };
};

/***获取日志id */
export const getDataMigrationLogId = (): YTRequest<string> => {
  return {
    url: '/basic/data/task/id',
    method: 'GET',
  };
};
