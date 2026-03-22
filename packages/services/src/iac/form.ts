import type { YTRequest } from '@slt/net';

export type FormComponentDTO = {
  id: string;
  data: string;
  /**
   * 配置类型
   * - table: 表格列、字段等配置
   * - tabs: 导航标签固定等配置
   * - form: 表单配置
   */
  type: 'table' | 'tabs' | 'form';
};

/**
 * 获取用户的系统配置项
 */
export const getFormComponent = (): YTRequest<FormComponentDTO[]> => {
  return {
    url: '/iac/form/component/get',
    method: 'GET',
  };
};

/**
 * 保存用户的系统配置项
 */
export const saveFormComponent = (params: FormComponentDTO): YTRequest<any> => {
  return {
    url: '/iac/form/component/save',
    data: params,
  };
};
