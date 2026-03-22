import { useReloadByTabSearch } from '@/hooks/bizHooks';
import { useOpenTaxRate, useTabSearch } from '@/store/system';
import { Flex } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import { BizTable, ExportBusinessType } from '@slt/biz-ui';
import { useMutation } from '@slt/net-query';
import {
  billSaleReportDetailHeader,
  billSaleReportDetailList,
  type RequestSaleReportDetailListData,
  type RequestSaleReportNetProfitAmountListData,
  type ResponseSaleReportDetailHeaderData,
  type ResponseSaleReportDetailListData,
} from '@slt/services';
import { getDateTimeRangesMap, zeroNumber } from '@slt/utils';
import { useEffect, useMemo, useState } from 'react';
import HeaderStatistics from './components/HeaderStatistics';
import { useDetailColumns } from './hooks/useDetailColumns';
import {
  BomStatisticsTypeOptions,
  IsBomOption,
  type SalesStatisticsHeaderData,
} from './types';
import { createStyles } from 'antd-style';

function SaleDetailStatistics() {
  const [summaryData, setSummaryData] =
    useState<ResponseSaleReportDetailHeaderData>({});
  const [headerData, setHeaderData] = useState<SalesStatisticsHeaderData>();
  const [searchData, setSearchData] =
    useState<RequestSaleReportNetProfitAmountListData>();
  const { tabSearch } = useTabSearch<{ billTypeList?: string[] }>();
  const { styles } = useStyles();
  const openTaxRate = useOpenTaxRate();
  const { form, tableRef } = useReloadByTabSearch<
    ResponseSaleReportDetailListData,
    CommonRecord
  >({ tabSearch });
  const { searchColumns, tableColumns, setBusinessTypes } = useDetailColumns({
    tabSearch: tabSearch as RequestSaleReportDetailListData,
    form,
    searchData,
  });
  const { mutate: mutateHeaderData } = useMutation(billSaleReportDetailHeader);

  const initialValues = useMemo(() => {
    const values: CommonRecord = {
      timeRange: getDateTimeRangesMap().last7Days,
      billDateTimeStart: getDateTimeRangesMap().last7Days[0].format(
        'YYYY-MM-DD HH:mm:ss',
      ),
      billDateTimeEnd: getDateTimeRangesMap().last7Days[1].format(
        'YYYY-MM-DD HH:mm:ss',
      ),
      bomList: IsBomOption.全部,
      bomSummaryType: BomStatisticsTypeOptions.按组合品统计,
    };
    if (tabSearch) {
      return {
        ...values,
        ...tabSearch,
      };
    }
    return values;
  }, [tabSearch]);

  useEffect(() => {
    if (!searchData) {
      return;
    }

    void mutateHeaderData(searchData).then((res) => {
      if (res.data) {
        const {
          // 商品数量 =合计销售数量
          saleQty = zeroNumber,
          totalAmount = zeroNumber,
          discountAmount = zeroNumber,
          purchaseTotalAmount = zeroNumber,
          // 合计销售收入（未开启管税）
          discountTotalAmount = zeroNumber,
          // 合计销售成本=销售成本
          billCostAmount = zeroNumber,
          netProfitAmount = zeroNumber,
          netProfitRate = zeroNumber,
          shareTotalAmount = zeroNumber,
          // 合计销售收入（开启管税）
          saleReceiveAmount = zeroNumber,
          taxAmount = zeroNumber,
          taxDiscountTotalAmount = zeroNumber,
          freightAmount = zeroNumber,
          freightCostAmount = zeroNumber,
        } = res.data;
        setHeaderData({
          summaryShareTotalAmount: shareTotalAmount,
          summarySaleQty: saleQty,
          summarySaleTotalCost: billCostAmount,
          netProfitAmount,
          saleReceiveAmount: openTaxRate
            ? saleReceiveAmount
            : discountTotalAmount, // 开启管税时合计销售收入取[saleReceiveAmount]，否则取[discountTotalAmount]
          freightAmount,
          freightCostAmount,
        });
        setSummaryData({
          saleQty,
          totalAmount,
          discountAmount,
          discountTotalAmount,
          purchaseTotalAmount,
          billCostAmount,
          netProfitAmount,
          netProfitRate,
          shareAmount: shareTotalAmount,
          saleReceiveAmount,
          taxAmount,
          taxDiscountTotalAmount,
          freightAmount,
          freightCostAmount,
        });
      }
    });
  }, [searchData, mutateHeaderData, openTaxRate]);

  return (
    <Flex className={styles.sale_detail_statistics} vertical>
      <BizTable
        className="sale-detail-statistics-table"
        search={{
          form,
          enableQuerySettings: true,
          labelCol: { span: 7 },
          initialValues,
          searchColumns,
          proportion: 4,
          onReset: () => {
            if (tabSearch?.billTypeList && tabSearch?.billTypeList.length > 0) {
              return;
            }

            setBusinessTypes([]);
          },
        }}
        requestConfig={{
          api: {
            url: billSaleReportDetailList().url,
          },
          extraParams: {
            taxEnable: !!openTaxRate, // 是否开启管税
          },
          beforeData: {
            beforeLabelInValueKeys: [
              'skuIdList',
              'consumerIdList',
              'shopIdList',
              'billTypeList',
            ],
            beforeSearchData: (data: CommonRecord) => {
              const { departmentIdList } = data;
              const newData: CommonRecord = {
                ...data,
                departmentIdList: departmentIdList?.length
                  ? [
                      (departmentIdList as number[])[
                        departmentIdList.length - 1
                      ],
                    ]
                  : [],
              };
              if (newData.bomList === undefined) {
                newData.bomList = [];
              } else {
                newData.bomList = Array.isArray(newData.bomList)
                  ? newData.bomList
                  : [newData.bomList];
              }
              if (newData.salesManIdList === undefined) {
                newData.salesManIdList = [];
              } else {
                newData.salesManIdList = Array.isArray(newData.salesManIdList)
                  ? newData.salesManIdList
                  : [newData.salesManIdList];
              }

              setSearchData(newData);
              return newData;
            },
          },
        }}
        exportConfig={{
          businessType: ExportBusinessType.销售明细统计导出,
          authId: '2175',
        }}
        toolbar={{
          left: headerData ? (
            <HeaderStatistics
              headerData={headerData}
              tooltips={{
                saleReceiveAmount: `销售收入=${openTaxRate ? '合计销售收入' : '合计折后金额'}`,
                netProfitAmount:
                  '销售毛利=销售收入+运费收入-销售成本-运费成本-费用分摊',
              }}
            />
          ) : null,
        }}
        table={{
          tableRef,
          id: 'salesDetailedStatistics',
          rowKey: 'id',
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
    </Flex>
  );
}

export default SaleDetailStatistics;

const useStyles = createStyles(({ prefixCls, css }) => {
  return {
    sale_detail_statistics: css`
      width: 100%;
      height: 100%;

      .sale-detail-statistics-table {
        .${prefixCls}-tooltip {
          max-width: 400px;
        }
      }
    `,
  };
});
