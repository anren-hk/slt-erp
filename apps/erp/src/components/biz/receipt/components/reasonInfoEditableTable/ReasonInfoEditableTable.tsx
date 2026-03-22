import { isNil } from 'lodash-es';
import {
  EditableTable,
  Flex,
  type EditableTableColumnType,
} from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import { CustomCollapse } from '../customCollapse/CustomCollapse';
import type { NewResultGoodsDTO } from '../../types';

type ReasonInfoEditableTableProps = {
  errorMsg?: string;
  columns?: EditableTableColumnType<NewResultGoodsDTO>[];
  dataSource?: NewResultGoodsDTO[];
  onRowDataChange?: (
    row: NewResultGoodsDTO,
    list: NewResultGoodsDTO[],
    changed: CommonRecord,
  ) => void;
};

/**错误信息-可编辑表格 */
export const ReasonInfoEditableTable = (
  props: ReasonInfoEditableTableProps,
) => {
  const { errorMsg, columns, dataSource, onRowDataChange } = props;

  return (
    <Flex vertical>
      {!isNil(columns) ? (
        <CustomCollapse title={errorMsg}>
          <EditableTable
            rowKey="rowNo"
            id="reasonInfoEditableTable"
            columnsSetting={false}
            resizableHeader
            pagination={false}
            scroll={{ y: 500 }}
            virtual
            columns={columns}
            dataSource={dataSource}
            handleSave={onRowDataChange}
          />
        </CustomCollapse>
      ) : (
        <div className="pb-xxs">{errorMsg}</div>
      )}
    </Flex>
  );
};
