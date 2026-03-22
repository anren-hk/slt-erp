import type { CommonRecord } from '@slt/base-utils';
import type {
  TaskModuleExecStatus,
  TaskManagementModule,
  TaskManagementType,
} from '@slt/utils';

export type BossTaskImportListByPageParams = {
  page?: number;
  pageSize?: number;
  businessType?: number;
  startTime?: string;
  endTime?: string;
  taskStatus?: string;
  taskType?: number;
};

export type BossTaskImportListByPageDTO = {
  /** 业务类型 */
  businessType?: string;
  /**
   * 已完成数量
   */
  completedNumber?: number;
  /**
   * 文件下载地址
   */
  fileUrl?: string;
  /**
   * 源文件地址
   */
  sourceFileUrl?: string;
  /**
   * 失败数量
   */
  failedNumber?: number;
  /**
   * 导入进度百分比
   */
  processPercent?: string;
  /**
   * 成功数量
   */
  successNumber?: number;
  /**
   * 任务状态 0-等待导入 1-正在导入 2-导入成功 3-导入失败 4-导入部分失败
   */
  taskStatus?: number;
  /**
   * 导入总数
   */
  totalNumber?: number;
  /** 导入状态文字 */
  status?: string;
  /** 业务类型文字 */
  businessName?: string;
  /**导入文件名 */
  sourceFileName?: string;
  /**失败原因 */
  failReason?: string;
  /**完成时间 */
  gmtFinished?: string;
};

export type ExportColumnItem = {
  exportColumn: string;
  exportShowName: string;
  children?: ExportColumnItem[];
};

/**导出 */
export type BossTaskExportParams = {
  /** 导出动态字段 */
  dynamicHeader?: boolean;
  /**模块枚举 */
  templateId: number;
  fileName?: string;
  /**按查询条件导出 */
  queryCondition?: CommonRecord;
  /** 用户导出列配置 */
  userExportConfigs?: ExportColumnItem[];
  /** 关联表导出列配置 */
  detailExportConfigs?: ExportColumnItem[];
};

export interface OtherTaskModuleList {
  /**
   * 菜单id
   */
  menuId?: string;
  /**
   * 菜单名字
   */
  menuName?: string;
  /**
   * 进行中的任务数量
   */
  processingTaskNum?: number;
  [property: string]: any;
}

/***
 * 其他任务
 */
export type BossOtherTaskData = {
  id?: string;
  taskTitle?: string;
  taskType?: TaskManagementModule;
  taskStatus?: TaskModuleExecStatus;
  taskStartTime?: string;
  taskEndTime?: string;
  taskProgress?: number;
  taskDescription?: string;
  taskReason?: string;
  taskResult?: string;
  failReason?: string;
  failListJson?: string;
  billId?: string;
  billNo?: string;
  [key: string]: any;
};

/**异步任务中心返回listDto */
export type BossTaskCenterListDTO = {
  /* 主键id
   */
  id: string;
  /**
   * 开始时间
   */
  startTime: string;
  /**
   * 任务模块code
   */
  taskModule: TaskManagementModule;
  /**
   * 任务模块
   */
  taskModuleName: string;
  /**
   * 任务状态code
   */
  taskStatus: TaskModuleExecStatus;
  /**
   * 任务状态
   */
  taskStatusName: string;
  /**
   * 任务标题code
   */
  taskTitle: TaskManagementType;
  /**
   * 任务标题
   */
  taskTitleName: string;
  [property: string]: any;
};

export interface TaskCenterPollingDataItem {
  /**
   * 单据id
   */
  billId: string;
  /**
   * 异常原因
   */
  exceptionReason: string;
  /**
   * 失败数据-各业务约定格式
   */
  failListJson: string;
  /**
   * 失败原因
   */
  failReason: string;
  /**
   * 任务id
   */
  id: string;
  /**
   * 进度-失败数量
   */
  processFailNum: number;
  /**
   * 进度-成功数量
   */
  processSuccessNum: number;
  /**
   * 进度-总数
   */
  processTotalNum: number;
  /**
   * 任务状态编码
   */
  taskStatus: TaskModuleExecStatus;
  /**
   * 任务状态名字
   */
  taskStatusName: string;

  /**  */
  taskCode: TaskManagementType;
  /**  */
  taskCodeName: keyof TaskManagementType;
  /**  */
  extendedParam?: string;

  [property: string]: any;
}

export interface TaskCenterPollingData {
  /**
   * 导出任务数量
   */
  exportTaskNum: number;
  /**
   * 导入任务数量
   */
  importTaskNum: number;
  /**
   * 其他任务数量
   */
  otherTaskNum: number;
  /**返回结果 */
  resultList?: TaskCenterPollingDataItem[];
  [property: string]: any;
}
