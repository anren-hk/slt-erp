import { Flex, Form, Typography } from '@slt/base-ui';
import { BizTable, ExportBusinessType, type BizTableRef } from '@slt/biz-ui';
import {
  financeRecordReportDimensionService,
  financeRecordReportService,
  type CategoryReportRecord,
  type DimensionReportVO,
  type FinanceRecordReportDimensionParams,
  type MapString,
} from '@slt/services';
import { useProfitColumns } from './hooks/useProfitColumns';
import { getDateTimeRangesMap } from '@slt/utils';
import dayjs from 'dayjs';
import TableRight from './components/TableRight';
import { useCallback, useRef, useState } from 'react';
import { addLevelToDataItems } from './utils';
import {
  DimensionTypeEnum,
  type FinanceRecordReportDimensionFormValues,
  type LevelData,
  type ProfitTableData,
} from './type';
import { DEFAULT_EXPANDED_VALUE, HAS_SELECT_LEVEL_KEY } from './constants';
import { routerMap } from '@/router/routerMap';
import { useOpenTab } from '@/hooks/useOpenTab';
import { cloneDeep } from 'lodash-es';
import { authIdsMap } from '@/constants/authIds';
import { defaultDateFormat, type CommonRecord } from '@slt/base-utils';

function ProfitList() {
  const [form] = Form.useForm<FinanceRecordReportDimensionFormValues>();
  const tableRef = useRef<BizTableRef<CommonRecord>>(null);
  const { openTab } = useOpenTab();

  const dimensionItemIdListByShop = Form.useWatch(
    'dimensionItemIdListByShop',
    form,
  );
  const dimensionItemIdListByClient = Form.useWatch(
    'dimensionItemIdListByClient',
    form,
  );

  const [dimensionData, setDimensionData] = useState<DimensionTypeEnum>();
  const [expandedRowKeys, setExpandedRowKeys] = useState<string[]>([]);
  const [levelData, setLevelData] = useState<LevelData>({});
  const [searchData, setSearchData] =
    useState<FinanceRecordReportDimensionFormValues>();
  const [tableData, setTableData] = useState<ProfitTableData>([]);
  const [levelKey, setLevelKey] = useState(DEFAULT_EXPANDED_VALUE);
  const [dimensionItemNameMap, setDimensionItemNameMap] = useState<MapString>();

  const onExpand = (record: CategoryReportRecord) => {
    const newExpandedRowKeys = expandedRowKeys.includes(record.id)
      ? expandedRowKeys.filter((key) => key !== record.id)
      : [...expandedRowKeys, record.id];
    setExpandedRowKeys(newExpandedRowKeys);
  };

  const { searchColumns, columns } = useProfitColumns({
    form,
    searchData,
    expandedRowKeys,
    onExpand,
    tableData,
    setDimensionData,
    dimensionData,
    dimensionItemNameMap,
    setDimensionItemNameMap,
  });

  const toManualRecalculateCostPage = useCallback(() => {
    openTab(routerMap.manualRecalculateCost.route);
  }, [openTab]);

  const handleFormatListData = (data: ProfitTableData) => {
    const diffLevelData = addLevelToDataItems(data);
    setLevelData(diffLevelData);
    setTableData(data);
  };

  const beforeSearchData = useCallback(
    (data: FinanceRecordReportDimensionFormValues) => {
      // 存储展示等级
      sessionStorage.setItem(HAS_SELECT_LEVEL_KEY, String(levelKey));
      const newData = cloneDeep(data);
      if (data.queryMonth) {
        newData.queryMonth = dayjs(data.queryMonth).format('YYYY-MM-DD');
      }
      if (data.dimensionItemIdListByShop) {
        newData.dimension = DimensionTypeEnum.店铺维度;
        newData.dimensionItemIdList = data.dimensionItemIdListByShop;
      }
      if (data.dimensionItemIdListByClient) {
        newData.dimension = DimensionTypeEnum.客户维度;
        newData.dimensionItemIdList = data.dimensionItemIdListByClient;
      }

      setSearchData({ ...newData });
      const newSearchData = cloneDeep(
        newData,
      ) as FinanceRecordReportDimensionParams;
      if (newData.dimensionItemIdList) {
        newSearchData.dimensionItemIdList = newData.dimensionItemIdList.map(
          (item) => item?.value,
        );
      }
      return newSearchData;
    },
    [levelKey],
  );

  // const alertText =
  //   staticsType === 'dimensionItemIdListByShop'
  //     ? '按店铺统计时，只统计自营店铺发生的数据，供销/代销的数据不统计'
  //     : '按客户统计时，由于部分收入和费用项目无法统计到客户维度（如库存类单据涉及到的其他入库收入、商品报损支出等），因此无法统计的项目均显示-';

  return (
    <Flex className="h-full w-full" vertical>
      <BizTable
        manualRequest={Boolean(
          dimensionData &&
            (dimensionItemIdListByShop?.length ||
              dimensionItemIdListByClient?.length),
        )}
        search={{
          form,
          initialValues: {
            queryMonth: getDateTimeRangesMap().today[0],
            filterZero: 1,
          },
          searchColumns,
          proportion: 4,
          onReset: () => {
            setDimensionData(undefined);
            setDimensionItemNameMap(undefined);
          },
        }}
        exportConfig={{
          businessType: dimensionData
            ? ExportBusinessType['按维度-利润表导出']
            : ExportBusinessType.利润表导出,
          authId: authIdsMap.profitList.export,
          exportExtraParams: {
            dynamicHeader: true,
          },
        }}
        requestConfig={{
          api: {
            url:
              dimensionData &&
              (dimensionItemIdListByShop?.length ||
                dimensionItemIdListByClient?.length)
                ? financeRecordReportDimensionService().url
                : financeRecordReportService().url,
          },
          beforeData: {
            beforeSearchData,
            beforeListData: (data, pageVO, responseData) => {
              let tableData = [];
              if (
                dimensionData &&
                (dimensionItemIdListByShop || dimensionItemIdListByClient)
              ) {
                const { dataSource = [], dimensionItemNameMap } =
                  responseData as DimensionReportVO;
                tableData = dataSource;
                setDimensionItemNameMap(dimensionItemNameMap);
              } else {
                tableData = responseData as unknown as CategoryReportRecord[];
              }

              handleFormatListData(tableData as ProfitTableData);
              return tableData;
            },
          },
        }}
        toolbar={{
          left: (
            <Flex align="center" gap={8}>
              <Typography.Text type="secondary">
                注：成本相关科目，如果在产生业务后执行了修改期初库存数量及成本/插单/修单/删单，采用T+1的算法，成本需要在第二天才会更新显示为最新成本
              </Typography.Text>
              <Typography.Link
                authId="2261"
                onClick={toManualRecalculateCostPage}
              >
                去手工核算最新成本
              </Typography.Link>
            </Flex>
          ),
          right: (
            <TableRight
              levelKey={levelKey}
              setLevelKey={setLevelKey}
              levelData={levelData}
              setExpandedRowKeys={setExpandedRowKeys}
            />
          ),
        }}
        showRowIndex={false}
        table={{
          id: 'profitList1742885687641',
          tableRef,
          rowKey: 'id',
          resizableHeader: false,
          columns: columns,
          rowSelection: false,
          wrapperClassName: 'px-sm',
          pagination: false,
          expandable: {
            expandIcon: () => null,
            indentSize: 0,
            expandedRowKeys,
            onExpand: (expanded, record) =>
              onExpand(record as CategoryReportRecord),
          },
          virtual: true,
        }}
      />
    </Flex>
  );
}

export default ProfitList;
