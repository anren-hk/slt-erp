import { useRef } from 'react';
import { BizTable, type BizTableRef } from '@slt/biz-ui';
import { Flex, Form } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import { bossTaskOtherCenterQuery } from '@slt/services';
import { useSearchColumns } from './columns/useSearchColumns';
import { useTableColumns } from './columns/useTableColumns';

const TaskManageMent = () => {
  const tableRef = useRef<BizTableRef<any>>(null);
  const [form] = Form.useForm<CommonRecord>();
  const { columns } = useTableColumns({ tableRef });
  const { searchColumns, initialValues } = useSearchColumns({ form });

  return (
    <Flex vertical className="h-full w-full">
      <BizTable
        requestConfig={{
          api: bossTaskOtherCenterQuery,
          onBeforeRequest(params) {
            const { executionTime, ...restParams } = params;
            return {
              ...restParams,
            };
          },
        }}
        search={{
          form,
          searchColumns,
          initialValues,
        }}
        table={{
          id: 'syncTaskManageMent',
          rowKey: 'id',
          columns,
          tableRef,
          wrapperClassName: 'px-xs',
          rowSelection: false,
        }}
      />
    </Flex>
  );
};

export default TaskManageMent;
