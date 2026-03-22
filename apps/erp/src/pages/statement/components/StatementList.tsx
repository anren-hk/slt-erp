import { Flex } from '@slt/base-ui';
import { BizTable } from '@slt/biz-ui';
import { ToolBarLeft } from './ToolBarLeft';
import {
  statementCustomerQueryPage,
  statementSupplierQueryPage,
} from '@slt/services';
import { StatementTypeEnum, type StatementListProps } from '../types';
import { useStatementList } from '../hooks/useStatementList';
import { exportBusinessTypeMap } from '../utils/constants';
import { authIdsMap } from '@/constants/authIds';

/** 客户、供应商对账单列表 */
export const StatementList = (props: StatementListProps) => {
  const { type, tableRef, searchColumns, columns, beforeSearchData } =
    useStatementList(props);
  return (
    <Flex className="h-full w-full">
      <BizTable
        requestConfig={{
          api:
            type === StatementTypeEnum.客户
              ? statementCustomerQueryPage
              : statementSupplierQueryPage,
          beforeData: {
            beforeSearchData,
          },
        }}
        search={{
          searchColumns,
        }}
        table={{
          id: '1748931917739',
          columns,
          tableRef,
          rowKey: 'id',
          wrapperClassName: 'px-sm',
          rowSelection: {
            type: 'checkbox',
          },
        }}
        exportConfig={{
          businessType: exportBusinessTypeMap[type],
          authId:
            type === StatementTypeEnum.客户
              ? authIdsMap.clientStatement.download
              : authIdsMap.supplierStatement.download,
          extraParams: {
            amountType: type,
          },
        }}
        toolbar={{
          left: <ToolBarLeft tableRef={tableRef} type={type} />,
        }}
      />
    </Flex>
  );
};
