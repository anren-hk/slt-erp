import type { YTRequest } from '@slt/net';
import type { SystemLogType } from '@slt/utils';
import type {
  LogRecordGetParams,
  LogRecordPageListDTO,
  LogRecordPageListParams,
  LogRecordParams,
} from './record.interface';

export const logRecordPageList = (
  data?: LogRecordPageListParams,
): YTRequest<LogRecordPageListDTO> => {
  return {
    url: '/log/record/page/list',
    data,
  };
};

/**日志分页查询 */
export const logRecordPageGet = (
  data?: LogRecordGetParams,
): YTRequest<LogRecordPageListDTO> => {
  return {
    url: '/log/record/page/get',
    data,
  };
};

/** 日志操作类型下拉框 */
export const logRecordOperateTypeInput = (data?: {
  typeList?: SystemLogType[];
  searchKey?: string;
}): YTRequest<{ key: string; value: string }[]> => {
  return {
    url: '/log/record/operate/type/input',
    data,
  };
};

/** 操作模块下拉框 */
export const logRecordOperateModuleInput = (data?: {
  searchKey?: string;
  typeList?: SystemLogType[];
}): YTRequest<{ key: string; value: string }[]> => {
  return {
    url: '/log/record/operate/module/input',
    data,
  };
};
/** 登录操作记录日志 */
export const logRecordLogin = (data: LogRecordParams): YTRequest<boolean> => {
  return {
    url: '/log/record/login',
    data,
  };
};

/** 点击菜单记录日志 */
export const logRecordMenuClick = (
  data: LogRecordParams & { menuName: string },
): YTRequest<boolean> => {
  return {
    url: '/log/record/menu/click',
    data,
  };
};
