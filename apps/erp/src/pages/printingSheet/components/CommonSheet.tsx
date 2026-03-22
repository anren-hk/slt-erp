import { Flex } from '@slt/base-ui';
import { BizTable } from '@slt/biz-ui';
import type { CommonSheetProps } from '../types';
import { useCommonSheet } from '../hooks/useCommonSheet';
import BottomView from '../bottomView';
import ToolBarLeft from './ToolBarLeft';
import { printingBillPageQuery } from '@slt/services';
import { BillBusinessType, BillTypeEnum } from '@slt/utils';

function CommonSheet(props: CommonSheetProps) {
  const { sheetType } = props;
  const {
    tableRef,
    searchColumns,
    columns,
    selectedRow,
    tabsData,
    summaryData,
    searchInitialValues,
    beforeListData,
    setSelectedRow,
  } = useCommonSheet(props);
  return (
    <Flex className="h-full w-full">
      <BizTable
        requestConfig={{
          api: printingBillPageQuery,
          transformTableData: (data) => {
            return data.page;
          },
          beforeData: {
            beforeLabelInValueKeys: ['includeGoodsSkuIdList'],
            beforeListData,
          },
          extraParams: {
            billType:
              sheetType === 1
                ? BillTypeEnum.印刷申请单
                : BillTypeEnum.印刷通知单,
            businessType:
              sheetType === 1
                ? BillBusinessType.印刷申请单
                : BillBusinessType.印刷通知单,
          },
        }}
        search={{
          searchColumns,
          initialValues: searchInitialValues,
        }}
        table={{
          id: '1744957454989',
          columns,
          tableRef,
          rowKey: 'id',
          wrapperClassName: 'px-sm',
          rowSelection: {
            type: 'checkbox',
          },
          autoRowClickStyle: true,
          onRow: (record) => {
            return {
              onClick: () => {
                setSelectedRow(record);
              },
            };
          },
        }}
        summaryData={summaryData}
        toolbar={{
          left: <ToolBarLeft tableRef={tableRef} sheetType={sheetType} />,
        }}
        bottomView={
          <BottomView
            tableRef={tableRef}
            sheetType={sheetType}
            selectedRow={selectedRow}
            tabsData={tabsData}
          />
        }
      />
    </Flex>
  );
}

export default CommonSheet;
