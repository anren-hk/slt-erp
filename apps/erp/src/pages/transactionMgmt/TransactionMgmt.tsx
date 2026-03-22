import { Flex } from '@slt/base-ui';
import { BizTable, ExportBusinessType, type BizTableRef } from '@slt/biz-ui';
import {
  fundPayTradeOrderListPage,
  type PayTradeOrderListPageDTO,
} from '@slt/services';
import { getColumns, getSearchColumns } from './columns';
import { useMemo, useRef } from 'react';
import { getDateTimeRangesMap } from '@slt/utils';
import { defaultDateFormat } from '@slt/base-utils';

/** 交易管理 */
const TransactionMgmt = () => {
  const tableRef = useRef<BizTableRef<PayTradeOrderListPageDTO>>(null);

  const columns = useMemo(() => getColumns(), []);
  const searchColumns = useMemo(() => getSearchColumns(), []);

  const initialValues = useMemo(() => {
    const last90Days = getDateTimeRangesMap().last90Days;
    return {
      createTime: last90Days,
      createStartTime: last90Days[0].format(defaultDateFormat.time),
      createEndTime: last90Days[1].format(defaultDateFormat.time),
    };
  }, []);

  return (
    <Flex vertical className="h-full w-full">
      <BizTable
        requestConfig={{
          api: fundPayTradeOrderListPage,
        }}
        search={{
          searchColumns,
          initialValues,
        }}
        table={{
          id: 'distributorMgmt',
          rowKey: 'id',
          tableRef,
          columns,
          rowSelection: false,
          wrapperClassName: 'px-sm',
        }}
        exportConfig={{
          businessType: ExportBusinessType.交易管理,
        }}
      />
    </Flex>
  );
};

export default TransactionMgmt;
