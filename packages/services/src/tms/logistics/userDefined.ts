import type { YTRequest } from '@slt/net';
import type {
  LogisticsUserDefinedTemplateAddParams,
  LogisticsUserDefinedTemplateDetailDTO,
  LogisticsUserDefinedTemplateEditorFieldMappingParams,
  LogisticsUserDefinedTemplateGroupClassifyDTO,
  LogisticsUserDefinedTemplatePageDTO,
  LogisticsUserDefinedTemplatePageParams,
  LogisticsUserDefinedTemplateUpdateParams,
  TemplateFieldInfoDTO,
} from './userDefined.interface';

/**自定义模板列表 */
export const tmsLogisticsUserDefinedTemplatePage = (
  data?: LogisticsUserDefinedTemplatePageParams,
): YTRequest<LogisticsUserDefinedTemplatePageDTO> => {
  return {
    url: '/tms/logistics/user/defined/template/list/by/page',
    data,
  };
};

/**新增自定义模板 */
export const tmsLogisticsUserDefinedTemplateAdd = (
  data?: LogisticsUserDefinedTemplateAddParams,
): YTRequest<string> => {
  return {
    url: '/tms/logistics/user/defined/template/add',
    data,
  };
};

/**编辑自定义模板 */
export const tmsLogisticsUserDefinedTemplateUpdate = (
  data?: LogisticsUserDefinedTemplateUpdateParams,
): YTRequest<any> => {
  return {
    url: '/tms/logistics/user/defined/template/update',
    data,
  };
};

/**自定义模板详情 */
export const tmsLogisticsUserDefinedTemplateDetail = (
  id?: string,
): YTRequest<LogisticsUserDefinedTemplateDetailDTO> => {
  return {
    method: 'GET',
    url: `/tms/logistics/user/defined/template/${id}`,
  };
};

/**复制自定义模板 */
export const tmsLogisticsUserDefinedTemplateCopy = (
  id: string,
): YTRequest<string> => {
  return {
    url: `/tms/logistics/user/defined/template/copy/${id}`,
  };
};

/**删除模板 */
export const tmsLogisticsUserDefinedTemplateDelete = (
  id?: string,
): YTRequest<boolean> => {
  return {
    url: `/tms/logistics/user/defined/template/delete/${id}`,
  };
};

/**设为默认模板 */
export const tmsLogisticsUserDefinedTemplatePreset = (
  id?: string,
): YTRequest<boolean> => {
  return {
    url: `/tms/logistics/user/defined/template/preset/${id}`,
  };
};

/**其他模板分类树 */
export const tmsLogisticsUserDefinedTemplateGroupClassifyList = (): YTRequest<
  LogisticsUserDefinedTemplateGroupClassifyDTO[]
> => {
  return {
    url: '/tms/logistics/user/defined/template/group/classify/list',
  };
};

/**打印模板编辑器-映射字段 */
export const tmsLogisticsUserDefinedTemplateEditorFieldMapping = (
  data: LogisticsUserDefinedTemplateEditorFieldMappingParams,
): YTRequest<TemplateFieldInfoDTO> => {
  return {
    url: `/tms/logistics/user/defined/template/editor/field/mapping/${data?.type}`,
  };
};
