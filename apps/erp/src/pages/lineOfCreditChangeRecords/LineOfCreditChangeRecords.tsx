import { BizTable } from '@slt/biz-ui';
import { financeCreditChangeBillListPage } from '@slt/services';
import { changeRecordColumns, searchColumns } from './columns';
import { BillTypeEnum } from '@slt/utils';

/**
 * @name 信用额度变动单
 */
const LineOfCreditChangeRecords = () => {
  return (
    <BizTable
      tableWrapperClassName="mx-xs"
      table={{
        id: 'lineOfCreditChangeRecordsTable',
        rowKey: 'id',
        rowSelection: false,
        columns: changeRecordColumns,
      }}
      search={{
        searchColumns,
      }}
      requestConfig={{
        extraParams: { billType: BillTypeEnum['信用额度变更单'] },
        api: financeCreditChangeBillListPage,
      }}
    />
  );
};

export default LineOfCreditChangeRecords;
