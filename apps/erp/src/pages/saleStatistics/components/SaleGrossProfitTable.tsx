import { BizTable, type BizTableRef } from '@slt/biz-ui';
import { getDateTimeRangesMap, zeroNumber } from '@slt/utils';
import { useGrossProfitColumns } from '../hooks/useGrossProfitColumns';
import {
  BomStatisticsTypeOptions,
  IsBomOption,
  SalesStatisticsDimensionType,
  type SalesStatisticsHeaderData,
  type SearchDataType,
} from '../types';
import { useCallback, useEffect, useRef, useState } from 'react';
import HeaderStatistics from './HeaderStatistics';
import { exportBusinessTypeMap, STATISTICS_TABLE_ID_MAP } from '../constants';
import type { CommonRecord } from '@slt/base-utils';
import {
  billSaleReportNetProfitAmountHeader,
  billSaleReportNetProfitAmountList,
  type RequestSaleReportNetProfitAmountHeaderData,
  type RequestSaleReportNetProfitAmountListData,
  type ResponseSaleReportNetProfitAmountHeaderData,
  type ResponseSaleReportNetProfitAmountListData,
} from '@slt/services';
import { useMutation } from '@slt/net-query';
import { Form, type StrOption } from '@slt/base-ui';
import { useOpenTaxRate } from '@/store/system';
import { cloneDeep } from 'lodash-es';

type SalesGrossProfitTableProps = {
  type: SalesStatisticsDimensionType;
};

function SaleGrossProfitTable(props: SalesGrossProfitTableProps) {
  const { type } = props;
  const tableRef =
    useRef<BizTableRef<ResponseSaleReportNetProfitAmountListData>>(null);
  const [headerData, setHeaderData] = useState<SalesStatisticsHeaderData>();
  const [summaryData, setSummaryData] =
    useState<ResponseSaleReportNetProfitAmountHeaderData>({});
  const [searchData, setSearchData] = useState<SearchDataType>();
  const [form] = Form.useForm<RequestSaleReportNetProfitAmountHeaderData>();
  const {
    searchColumns,
    tableColumns = [],
    setBusinessTypes,
  } = useGrossProfitColumns({
    form,
    type,
    searchData,
  });
  const openTaxRate = useOpenTaxRate();

  const { mutate: mutateHeaderData } = useMutation(
    billSaleReportNetProfitAmountHeader,
  );

  useEffect(() => {
    if (!searchData) {
      return;
    }

    const { skuIdList, ...rest } = searchData;

    const searchParams = cloneDeep(
      rest,
    ) as RequestSaleReportNetProfitAmountHeaderData;
    if (skuIdList && skuIdList.length > 0) {
      searchParams.skuIdList = skuIdList.map((item) => item.value);
    }

    void mutateHeaderData(searchParams).then((res) => {
      if (res.data) {
        const {
          summaryShareTotalAmount = zeroNumber,
          summarySaleQty = zeroNumber,
          summaryDiscountTotalAmount = zeroNumber,
          summarySaleTotalCost = zeroNumber,
          netProfitAmount = zeroNumber,
          // 合计所需数据
          outSaleQty = zeroNumber,
          returnSaleQty = zeroNumber,
          outDiscountTotalAmount = zeroNumber,
          returnDiscountTotalAmount = zeroNumber,
          outSaleTotalCost = zeroNumber,
          returnSaleTotalCost = zeroNumber,
          netProfitRate = zeroNumber,
          saleReceiveAmount = zeroNumber,
          freightAmount = zeroNumber,
          freightCostAmount = zeroNumber,
        } = res.data;
        setHeaderData({
          summaryShareTotalAmount,
          summarySaleQty,
          summarySaleTotalCost,
          netProfitAmount,
          saleReceiveAmount: openTaxRate
            ? saleReceiveAmount
            : summaryDiscountTotalAmount, // 开启管税时合计销售收入取[saleReceiveAmount]，否则取[summaryDiscountTotalAmount]
          freightAmount,
          freightCostAmount,
        });
        setSummaryData({
          outSaleQty,
          returnSaleQty,
          summarySaleQty,
          outDiscountTotalAmount,
          returnDiscountTotalAmount,
          summaryDiscountTotalAmount,
          outSaleTotalCost,
          returnSaleTotalCost,
          summarySaleTotalCost,
          netProfitAmount,
          netProfitRate,
          shareAmount: summaryShareTotalAmount,
          saleReceiveAmount,
          freightAmount,
          freightCostAmount,
        });
      }
    });
  }, [searchData, mutateHeaderData, openTaxRate]);

  const rowKeyByType = useCallback((type: SalesStatisticsDimensionType) => {
    switch (type) {
      case SalesStatisticsDimensionType['单据']:
        return 'billId';
      case SalesStatisticsDimensionType['商品']:
        return 'skuId';
      case SalesStatisticsDimensionType['客户']:
        return 'consumerId';
      case SalesStatisticsDimensionType['店铺']:
        return 'shopId';
      default:
        return '';
    }
  }, []);

  return (
    <BizTable<
      ResponseSaleReportNetProfitAmountListData,
      RequestSaleReportNetProfitAmountListData
    >
      className={'sale-gross-profit-table' + type}
      search={{
        form: form,
        labelCol: { span: 7 },
        initialValues: {
          timeRange: getDateTimeRangesMap().last7Days,
          billDateTimeStart: getDateTimeRangesMap().last7Days[0].format(
            'YYYY-MM-DD HH:mm:ss',
          ),
          billDateTimeEnd: getDateTimeRangesMap().last7Days[1].format(
            'YYYY-MM-DD HH:mm:ss',
          ),
          bomList: IsBomOption.全部,
          bomSummaryType: BomStatisticsTypeOptions.按组合品统计,
        },
        searchColumns,
        proportion: 4,
        onReset: () => {
          setBusinessTypes([]);
        },
      }}
      requestConfig={{
        api: {
          url: billSaleReportNetProfitAmountList().url,
        },
        extraParams: {
          reportType: type,
          taxEnable: !!openTaxRate, // 是否开启管税
        },
        beforeData: {
          // beforeLabelInValueKeys: ['skuIdList'],
          beforeSearchData: (data: CommonRecord) => {
            const { skuIdList, departmentIdList } = data || {};
            const newSearchData: SearchDataType = {
              ...data,
              bomList: data.bomList === undefined ? [] : [data.bomList],
              salesManIdList:
                data.salesManIdList === undefined ? [] : [data.salesManIdList],
              departmentIdList: departmentIdList?.length
                ? [(departmentIdList as number[])[departmentIdList.length - 1]]
                : [],
            };
            setSearchData(newSearchData);
            const newData = cloneDeep(
              newSearchData,
            ) as RequestSaleReportNetProfitAmountHeaderData;
            if (skuIdList && skuIdList.length > 0) {
              newData.skuIdList = (skuIdList as StrOption[]).map(
                (item) => item.value,
              );
            }
            return newData;
          },
        },
      }}
      exportConfig={{
        businessType: exportBusinessTypeMap[type],
        authId: '2174',
      }}
      toolbar={{
        left: headerData ? (
          <HeaderStatistics
            headerData={headerData}
            tooltips={{
              saleReceiveAmount: `销售收入=${openTaxRate ? '合计销售收入' : '合计销售金额'}`,
              netProfitAmount:
                '销售毛利=销售收入+运费收入-销售成本-运费成本-费用分摊',
            }}
          />
        ) : null,
      }}
      table={{
        tableRef,
        id: STATISTICS_TABLE_ID_MAP[type],
        rowKey: rowKeyByType(type),
        columns: tableColumns,
        rowSelection: false,
        wrapperClassName: 'px-sm',
        pagination: {
          showQuickJumper: false,
          simple: { readOnly: true },
        },
      }}
      summaryData={summaryData}
    />
  );
}

export default SaleGrossProfitTable;
