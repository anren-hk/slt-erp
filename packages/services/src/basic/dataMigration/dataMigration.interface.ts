export interface DataMigrationUserInfoDto {
  [key: string]: unknown;
  companyOrMobile?: string;
  password?: string;
}

export interface DataMigrationCheckTaskResponse {
  hasExecTask?: boolean;
  username?: string;
  hasBaseData?: boolean;
  isExist?: boolean;
  isAdmin?: boolean;
}

export type DataMigrationListByPageParams = {
  page?: number;
  pageSize?: number;
  userId?: string;
  taskId?: string;
};

export type DataMigrationListByPageDTO = {
  /** id */
  id?: string;
  /**
   * 需要迁移的模块
   */
  module?: string;
  /**
   * 对应的模块
   */
  mapModule?: string;
  /**
   * 迁移规则
   */
  rules?: string;
  status?: 'COMPLETED' | 'FAILED' | 'IN_PROGRESS';
};

export type DataMigrationStartMigrationResponse = {
  taskId: string;
};

export type DataMigrationStartMigrationParams = {
  types?: string[];
  password?: string;
  companyOrMobile?: string;
};
