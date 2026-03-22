import { ConfigForm, Partition } from '@slt/base-ui';
import { getBaseInfoConfigs } from './utils/formConfig';

/** 基本信息 */
export const BaseInfo = () => {
  return (
    <Partition title="基本信息" className="pb-0" id="baseInfo">
      <ConfigForm proportion={4} isShowAll list={getBaseInfoConfigs()} />
    </Partition>
  );
};
