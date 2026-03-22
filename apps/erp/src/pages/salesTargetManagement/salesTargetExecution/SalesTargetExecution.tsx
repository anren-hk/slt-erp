import { Flex, FullSpin } from '@slt/base-ui';
import { HeaderInfo } from './HeaderInfo';
import { useTargetExecution } from '../hooks/useTargetExecution';
import { BizTable, ExportBusinessType } from '@slt/biz-ui';
import { authIdsMap } from '@/constants/authIds';
import { createStyles } from 'antd-style';
import { stockSalesTargetExecuteDetail } from '@slt/services';
import { isNil } from 'lodash-es';

function SalesTargetExecution() {
  const {
    id,
    tableRef,
    summaryData,
    targetExecutionInfo,
    expandedRowKeys,
    columns,
    noShowDetailTable,
    isCompanyAndDecomposeMonth,
    getRowClassName,
    beforeListData,
    onExpand,
  } = useTargetExecution();
  const { styles } = useStyles();

  if (!targetExecutionInfo) {
    return <FullSpin spinning />;
  }
  return (
    <Flex vertical className={styles.detail_table}>
      <HeaderInfo targetExecutionInfo={targetExecutionInfo} />
      {!noShowDetailTable ? (
        <Flex className="h-0 min-h-[760px] flex-1">
          <BizTable
            search={false}
            requestConfig={{
              api: stockSalesTargetExecuteDetail(),
              transformTableData: (data) => {
                return data.pageData;
              },
              extraParams: {
                salesTargetId: id,
              },
              beforeData: {
                beforeListData: beforeListData,
              },
            }}
            showRowIndex={!isCompanyAndDecomposeMonth}
            renderIndex={(value) => {
              if (isNil(value)) {
                return ' ';
              }
              return value;
            }}
            table={{
              id: 'salesTargetExecution',
              tableRef,
              columns,
              rowSelection: false,
              rowKey: 'id',
              rowClassName: isCompanyAndDecomposeMonth
                ? getRowClassName
                : undefined,
              wrapperClassName: 'px-sm',
              expandable: {
                expandIcon: () => null,
                indentSize: 0,
                expandedRowKeys,
                onExpand: (expanded, record) => onExpand(record),
              },
              virtual: true,
            }}
            exportConfig={{
              exportExtraParams: {
                id,
                dynamicHeader: true,
              },
              businessType: ExportBusinessType.销售目标执行情况导出,
              authId: authIdsMap.salesTargetManagement.export,
              tableId: 'salesTargetExecution',
            }}
            summaryData={summaryData}
          />
        </Flex>
      ) : null}
    </Flex>
  );
}

export default SalesTargetExecution;

const useStyles = createStyles(({ css, prefixCls, token }) => ({
  detail_table: css`
    width: 100%;
    height: 100%;
    background-color: ${token.colorBgContainer};
    .${prefixCls}-table {
      .sub-total-row {
        background-color: #f0f0f0;
        :hover {
          .${prefixCls}-table-cell {
            background-color: #f0f0f0;
          }
        }
        .${prefixCls}-table-cell.${prefixCls}-table-cell-fix-right {
          background-color: #f0f0f0;
        }
      }
    }
  `,
}));
