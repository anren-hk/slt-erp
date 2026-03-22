import { useReloadByTabSearch } from '@/hooks/bizHooks';
import { useTabSearch } from '@/store/system';
import { Flex } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import {
  BizTable,
  ExportBusinessType,
  getValueByLabelInValue,
} from '@slt/biz-ui';
import { useMutation } from '@slt/net-query';
import {
  billPurchaseDetailStatisticsQuery,
  billPurchaseHeaderStatisticsQuery,
  type RequestPurchaseHeaderStatisticsQueryData,
  type ResponsePurchaseDetailStatisticsData,
} from '@slt/services';
import { getDateTimeRangesMap } from '@slt/utils';
import { useCallback, useEffect, useMemo, useState } from 'react';
import HeaderStatistics from './components/HeaderStatistics';
import { useDetailColumns } from './hooks/useDetailColumns';
import {
  GoodsQueryType,
  PurchaseStatisticsDimensionType,
  type PurchaseStatisticsHeaderData,
} from './types';

const beforeLabelInValueKeys = ['skuIds', 'warehouseId', 'supplierId'];

type Props = {
  type: PurchaseStatisticsDimensionType;
};

function PurchaseDetailStatistics(props: Props) {
  const { type } = props;
  const [summaryData, setSummaryData] = useState<CommonRecord>({});
  const [headerData, setHeaderData] = useState<PurchaseStatisticsHeaderData>();
  const [searchData, setSearchData] =
    useState<RequestPurchaseHeaderStatisticsQueryData>();
  const { mutate: mutateHeaderStatisticsData, isMutating: isLoading } =
    useMutation(billPurchaseHeaderStatisticsQuery);
  const { tabSearch } = useTabSearch();
  const { form, tableRef } = useReloadByTabSearch<
    ResponsePurchaseDetailStatisticsData,
    CommonRecord
  >({ tabSearch });
  const { searchColumns, tableColumns } = useDetailColumns();

  useEffect(() => {
    if (!searchData) {
      return;
    }

    void mutateHeaderStatisticsData(searchData).then((res) => {
      if (res.data) {
        const {
          billCount,
          totalPurchaseCount,
          totalAmount,
          totalDiscountAmount,
          totalTaxAmount,
          totalTaxDiscountTotalAmount,
        } = res.data;
        setHeaderData({
          totalPurchaseCount,
          totalAmount: totalDiscountAmount,
          billCount,
        });
        setSummaryData({
          qty: totalPurchaseCount,
          totalAmount: totalAmount,
          discountTotalAmount: totalDiscountAmount,
          taxAmount: totalTaxAmount,
          taxDiscountTotalAmount: totalTaxDiscountTotalAmount,
        });
      }
    });
  }, [searchData, mutateHeaderStatisticsData]);

  const tableInitialValues = useMemo(() => {
    const value = {
      inquiryTimeRange: getDateTimeRangesMap().last7Days,
      startTime: getDateTimeRangesMap().last7Days[0].format(
        'YYYY-MM-DD HH:mm:ss',
      ),
      endTime: getDateTimeRangesMap().last7Days[1].format(
        'YYYY-MM-DD HH:mm:ss',
      ),
      goodsQueryType: GoodsQueryType['拆分为子商品统计'],
    };
    if (tabSearch) {
      return tabSearch;
    }
    return value;
  }, [tabSearch]);

  const getExportParams = useCallback(() => {
    const param = getValueByLabelInValue(
      form.getFieldsValue(true),
      beforeLabelInValueKeys,
    );
    const params = {
      queryCondition: {
        ...param,
      },
    };

    return params;
  }, [form]);

  const exportFileName = useMemo(() => {
    switch (type) {
      case PurchaseStatisticsDimensionType['单据+规格维度']:
        return '采购汇总统计-单据规格维度';
      default:
        return '采购报表明细';
    }
  }, [type]);

  return (
    <Flex className="h-full w-full" vertical>
      <BizTable
        search={{
          form,
          initialValues: tableInitialValues,
          searchColumns,
          proportion: 4,
        }}
        exportConfig={{
          businessType: ExportBusinessType.采购报表明细导出,
          authId: '2172',
          getParams: getExportParams,
          exportExtraParams: {
            fileName: exportFileName,
          },
        }}
        requestConfig={{
          api: {
            url: billPurchaseDetailStatisticsQuery().url,
          },
          beforeData: {
            beforeLabelInValueKeys,
            beforeSearchData: (data) => {
              delete data.inquiryTimeRange;
              setSearchData(data as RequestPurchaseHeaderStatisticsQueryData);
              return data;
            },
          },
        }}
        toolbar={{
          left:
            headerData && !isLoading ? (
              <HeaderStatistics headerData={headerData} />
            ) : null,
        }}
        table={{
          tableRef,
          id: 'purchaseDetailStatistics',
          rowKey: 'id',
          columns: tableColumns,
          rowSelection: false,
          wrapperClassName: 'px-sm',
        }}
        summaryData={summaryData}
      />
    </Flex>
  );
}

export default PurchaseDetailStatistics;
