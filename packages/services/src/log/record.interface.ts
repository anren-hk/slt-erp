import type { OperateTerminalType, SystemLogType } from '@slt/utils';

export type LogRecordPageListParams = {
  /** 开始时间 */
  startTime?: string;
  /** 结束时间 */
  endTime?: string;
  /** 操作内容 */
  logDetail?: string;
  /** 日志类型  1-ERP 2-后台 3-特殊
   * erp日志系统传[1,3]; 后台日志系统传[2,3]
   */
  logTypeList: number[];
  /** 操作模块 */
  operateModule?: string;
  /** 操作类型 */
  operateType?: number;
  /** erp下拉选择的操作账号id  */
  operateUserId?: number;
  /** 后台e模糊查询操作账号 */
  operateUsrName?: string;
};

export type LogRecordPageListDTO = {
  /** 操作内容 */
  logDetail?: string;
  /** IP地址 */
  operateIp?: string;
  /** 操作手机号 */
  operateMobile?: string;
  /** 操作模块 */
  operateModule?: string;
  /** 操作端 1-PC */
  operateTerminal?: number;
  /** 操作时间 */
  operateTime?: string;
  /** 操作类型枚举 */
  operateType?: number;
  /** 操作人 */
  operateUser?: string;
  /** 操作员类型（仅BOSS日志）
   * 1 客户；2 运营
   */
  operateUserType?: number;
};

export type LogRecordGetParams = {
  /** 业务数据id */
  businessId?: number | string;
  /** 是否特殊日志类型 */
  isSpecialType?: boolean;
  /** 操作模块 */
  operateModule?: string;
  /** 查询来源 1-Erp 2-Boss */
  searchSource?: SystemLogType;
};

export type LogRecordParams = {
  /** 日志类型 */
  logType: SystemLogType;
  /** 操作端 1-PC */
  operateTerminal: OperateTerminalType;
};
