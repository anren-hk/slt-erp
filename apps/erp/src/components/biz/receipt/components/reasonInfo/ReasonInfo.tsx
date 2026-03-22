import { isNil } from 'lodash-es';
import { Flex, Table, type TableColumnType } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import { CustomCollapse } from '../customCollapse/CustomCollapse';

type ReasonInfoProps<T extends CommonRecord> = {
  errorMsg?: string;
  columns?: TableColumnType<T>[];
  dataSource?: T[];
  label?: React.ReactNode; // 外部传入的标签文案
};

/**错误信息纯展示 */
export const ReasonInfo = <T extends CommonRecord>(
  props: ReasonInfoProps<T>,
) => {
  const { errorMsg, columns, dataSource, label } = props;

  return (
    <Flex className="pb-sm" vertical>
      {!isNil(columns) ? (
        <CustomCollapse title={errorMsg}>
          <Table
            id="reasonInfoList"
            rowKey="rowNo"
            columns={columns}
            dataSource={dataSource}
            pagination={false}
            virtual
            scroll={{ y: 'auto' }}
          />
        </CustomCollapse>
      ) : (
        <div className="pb-xxs">
          {errorMsg}
          {label ? <span className="pl-base">{label}</span> : null}
        </div>
      )}
    </Flex>
  );
};
