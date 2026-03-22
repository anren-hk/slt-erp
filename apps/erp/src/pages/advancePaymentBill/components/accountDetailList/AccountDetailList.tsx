import { useMemo } from 'react';
import type { AccountDetailListProps } from './AccountDetailList.types';
import { Flex, Table, type TableColumnType } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';

/**
 * @name 账户明细
 */
export const AccountDetailList = (props: AccountDetailListProps) => {
  const { isAdvancePayment, clickedRow } = props;
  const { detailList = [] } = clickedRow || {};

  const columns: TableColumnType<CommonRecord>[] = useMemo(() => {
    return [
      { title: '账户名称', key: 'accountName', width: '20%' },
      { title: '账户编码', key: 'accountNo', width: '20%' },
      { title: '结算方式', key: 'settlementTypeText', width: '20%' },
      { title: '金额', key: 'amount', width: '20%' },
      { title: '明细备注', key: 'remark', width: '20%' },
    ];
  }, []);

  return (
    <Flex className="h-full overflow-hidden">
      <Table
        id="1732787880"
        rowKey="id"
        columns={columns}
        dataSource={detailList}
        pagination={false}
        scroll={{ y: 'auto', x: true }}
      />
    </Flex>
  );
};
