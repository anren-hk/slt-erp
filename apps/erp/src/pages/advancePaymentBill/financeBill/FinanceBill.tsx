import { useMemo } from 'react';
import type { ReactElement } from 'react';
import {
  BizTable,
  ExportBusinessType,
  getOperateLogTabItem,
} from '@slt/biz-ui';
import { Button, Flex, CustomTabs, type TabsProps } from '@slt/base-ui';
import { getColumns, getDateInitValues, getSearchColumns } from './columns';
import { useFinanceBill } from './useFinanceBill';
import type { FinanceBillProps } from './FinanceBill.types';
import { AccountDetailList } from '../components/accountDetailList/AccountDetailList';
import { useStyles } from './FinanceBill.styles';
import { BillTypeEnum, SystemLogType } from '@slt/utils';
import { routerMap } from '@/router/routerMap';
import clsx from 'clsx';
import {
  financeAdvanceFinanceBillCalculateTotalAmount,
  financeAdvanceFinanceBillList,
} from '@slt/services';
import { authIdsMap } from '@/constants/authIds';

const configMap = {
  [BillTypeEnum.预收款单]: {
    billName: '预收款单',
    exportConfig: {
      businessType: ExportBusinessType.预收款单导出,
      authId: '2190',
    },
  },
  [BillTypeEnum.预付款单]: {
    billName: '预付款单',
    exportConfig: {
      businessType: ExportBusinessType.预付款单导出,
      authId: '2191',
    },
  },
} as const;

export const FinanceBill = (props: FinanceBillProps) => {
  const { billType } = props;
  const { styles } = useStyles();
  const {
    form,
    tableRef,
    isAdvancePayment,
    selectedRowKeys,
    clickedRow,
    getExportParams,
    handleBeforeListReset,
    handleClickRow,
    handleAddBill,
    handleToDetailPage,
    handleBatchDeleteDraft,
    handleSelectedRows,
    handleDelete,
    handleToEditPage,
    handleCleanSelectedRows,
  } = useFinanceBill(props);

  const initialValues = useMemo(() => getDateInitValues('billDateTime'), []);
  const authConf = useMemo(
    () =>
      isAdvancePayment
        ? authIdsMap.advancePaymentBill
        : authIdsMap.advanceReceivedBill,
    [isAdvancePayment],
  );

  const columns = useMemo(
    () =>
      getColumns({
        authConf,
        isAdvancePayment,
        toDetailPage: handleToDetailPage,
        toEditPage: handleToEditPage,
        onDelete: handleDelete,
      }),
    [
      authConf,
      isAdvancePayment,
      handleToDetailPage,
      handleToEditPage,
      handleDelete,
    ],
  );

  const searchColumns = useMemo(
    () =>
      getSearchColumns({
        isAdvancePayment,
      }),
    [isAdvancePayment],
  );

  const leftToolbar = useMemo((): ReactElement => {
    return (
      <Flex gap={8}>
        <Button
          color="primary"
          variant="solid"
          authId={authConf.add}
          onClick={handleAddBill}
        >
          新增
        </Button>
        <Button
          color="primary"
          variant="outlined"
          authId={authConf.batchDel}
          onClick={handleBatchDeleteDraft}
        >
          批量删除草稿
        </Button>
      </Flex>
    );
  }, [authConf.add, authConf.batchDel, handleAddBill, handleBatchDeleteDraft]);

  const tabsItems: TabsProps['items'] = useMemo(() => {
    return [
      {
        key: '1',
        label: '账户明细',
        children: (
          <AccountDetailList
            isAdvancePayment={isAdvancePayment}
            clickedRow={clickedRow}
          />
        ),
      },
      getOperateLogTabItem({
        operateModule: isAdvancePayment
          ? routerMap.advancePaymentBill.name
          : routerMap.advanceReceivedBill.name,
        searchSource: SystemLogType.ERP,
        recordId: clickedRow?.id,
      }),
    ];
  }, [isAdvancePayment, clickedRow]);

  return (
    <Flex vertical className="h-full">
      <BizTable
        table={{
          id: '1732674783',
          columns,
          tableRef,
          rowKey: 'id',
          wrapperClassName: 'px-sm',
          rowSelection: {
            type: 'checkbox',
            selectedRowKeys,
            columnWidth: 50,
            onChange: handleSelectedRows,
          },
          autoRowClickStyle: true,
          onRow: (record) => ({
            onClick: () => {
              handleClickRow(record);
            },
          }),
        }}
        search={{
          form,
          searchColumns,
          initialValues,
        }}
        exportConfig={{
          ...configMap[billType].exportConfig,
          getParams: getExportParams,
        }}
        requestConfig={{
          api: financeAdvanceFinanceBillList,
          extraParams: {
            billType,
          },
          beforeData: {
            beforeListData: (data) => {
              handleBeforeListReset(data);
              return data;
            },
          },
          onRequestFinally: () => {
            handleCleanSelectedRows();
          },
        }}
        toolbar={{ left: leftToolbar }}
        summaryApi={financeAdvanceFinanceBillCalculateTotalAmount}
        summaryData={[
          {
            key: 'totalAmount',
            needDecimals: 2,
          },
        ]}
        bottomView={
          <div
            className={clsx(
              styles.finance_bill_tabs_wrap,
              'h-full overflow-hidden',
            )}
          >
            <CustomTabs items={tabsItems} />
          </div>
        }
      />
    </Flex>
  );
};
