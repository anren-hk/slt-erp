import { ConfigForm, Partition } from '@slt/base-ui';
import { useDepartments } from '@slt/biz-ui';
import { getBaseInfoConfigs } from './utils/formConfig';
import type { PrintingBillVO } from '@slt/services';
import type { OperationTypes } from './types';

/** 基本信息 */
export const BaseInfo = (props: {
  billNoRepeatRef: React.MutableRefObject<string | null>;
  detailData?: PrintingBillVO;
  type: OperationTypes;
}) => {
  const { billNoRepeatRef, detailData, type } = props;
  const { departmentOptions } = useDepartments();

  return (
    <Partition title="基本信息" className="pb-0" id="baseInfo">
      <ConfigForm
        proportion={4}
        isShowAll
        list={getBaseInfoConfigs({
          departmentOptions,
          billNoRepeatRef,
          detailData,
          type,
        })}
      />
    </Partition>
  );
};
