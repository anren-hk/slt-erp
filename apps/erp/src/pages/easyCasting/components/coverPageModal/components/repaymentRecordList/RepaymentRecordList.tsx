import { BizTable } from '@slt/biz-ui';
import { fundFinanceEasyInvestPageRepayRecord } from '@slt/services';
import { columns } from './data';

/** 易投流-还款记录 */
export const RepaymentRecordList = () => {
  return (
    <BizTable
      search={false}
      table={{
        id: '1763197555339',
        rowKey: 'id',
        columns,
        rowSelection: false,
      }}
      requestConfig={{
        api: fundFinanceEasyInvestPageRepayRecord,
      }}
    />
  );
};
