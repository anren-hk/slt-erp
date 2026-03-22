import { ConfigForm } from '@slt/base-ui';
import { baseInfoFormConfigs } from './columns';

/**
 * @description 新增促销规则 - 基本信息
 * @author anye
 * @date 2024-11-01
 */
export const BaseInfoContent = () => {
  return <ConfigForm list={baseInfoFormConfigs} isShowAll proportion={3} />;
};
