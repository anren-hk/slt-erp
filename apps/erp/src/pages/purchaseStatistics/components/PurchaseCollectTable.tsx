import {
  BizTable,
  type BizTableRef,
  getValueByLabelInValue,
} from '@slt/biz-ui';
import { getDateTimeRangesMap, WarehouseTypeEnum } from '@slt/utils';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  billPurchaseCollectStatisticsQuery,
  billPurchaseHeaderStatisticsQuery,
  type ResponsePurchaseCollectStatisticsData,
} from '@slt/services';
import { exportBusinessTypeMap, STATISTICS_TABLE_ID_MAP } from '../constants';
import { useCollectColumns } from '../hooks/useCollectColumns';
import {
  GoodsQueryType,
  PurchaseStatisticsDimensionType,
  type PurchaseStatisticsHeaderData,
  type RequestPurchaseHeaderStatisticsFormData,
} from '../types';
import HeaderStatistics from './HeaderStatistics';
import { useMutation } from '@slt/net-query';
import type { CommonRecord } from '@slt/base-utils';
import { Form } from '@slt/base-ui';
import { handleFormatSearchData } from '../utils';

type PurchaseCollectStatisticsProps = {
  type: PurchaseStatisticsDimensionType;
};

const basicValues = {
  inquiryTimeRange: getDateTimeRangesMap().last7Days,
  startTime: getDateTimeRangesMap().last7Days[0].format('YYYY-MM-DD HH:mm:ss'),
  endTime: getDateTimeRangesMap().last7Days[1].format('YYYY-MM-DD HH:mm:ss'),
};

const getInitialValues = (type: PurchaseStatisticsDimensionType) => {
  switch (type) {
    case PurchaseStatisticsDimensionType.规格:
    case PurchaseStatisticsDimensionType.供应商:
      return basicValues;
    case PurchaseStatisticsDimensionType.仓库:
      return {
        ...basicValues,
        warehouseTypeList: [WarehouseTypeEnum.实物仓],
      };
    case PurchaseStatisticsDimensionType.单据:
      return {
        ...basicValues,
        goodsQueryType: GoodsQueryType['拆分为子商品统计'],
      };
    default:
      return basicValues;
  }
};

function PurchaseCollectTable(props: PurchaseCollectStatisticsProps) {
  const { type } = props;
  const tableRef =
    useRef<BizTableRef<ResponsePurchaseCollectStatisticsData>>(null);
  const [headerData, setHeaderData] = useState<PurchaseStatisticsHeaderData>();
  const [summaryData, setSummaryData] = useState<CommonRecord>({});
  const [searchData, setSearchData] =
    useState<RequestPurchaseHeaderStatisticsFormData>();
  const { searchColumns, tableColumns } = useCollectColumns({
    type,
    searchData,
  });
  const [form] = Form.useForm<CommonRecord>();
  const { mutate: mutateHeaderStatisticsData, isMutating: isLoading } =
    useMutation(billPurchaseHeaderStatisticsQuery);

  useEffect(() => {
    if (!searchData) {
      return;
    }

    const requestParams = handleFormatSearchData(searchData);
    void mutateHeaderStatisticsData(requestParams).then((res) => {
      if (res.data) {
        const {
          billCount,
          purchaseCount,
          returnCount,
          totalPurchaseCount,
          purchaseDiscountAmount,
          returnDiscountAmount,
          totalDiscountAmount,
          billTotalNum,
          goodsTotalNum,
          discountTotalAmount,
          ...rest
        } = res.data;

        if (type === PurchaseStatisticsDimensionType['单据']) {
          {
            setHeaderData({
              totalPurchaseCount: goodsTotalNum,
              totalAmount: discountTotalAmount,
              billCount: billTotalNum,
            });
          }
        } else {
          setHeaderData({
            totalPurchaseCount,
            totalAmount: totalDiscountAmount,
            billCount,
          });
        }

        setSummaryData({
          ...rest,
          discountTotalAmount,
          purchaseQty: purchaseCount,
          returnQty: returnCount,
          purchaseTotalQty: totalPurchaseCount,
          purchaseAmount: purchaseDiscountAmount,
          returnAmount: returnDiscountAmount,
          purchaseTotalAmount: totalDiscountAmount,
          num: goodsTotalNum,
        });
      }
    });
  }, [searchData, mutateHeaderStatisticsData, type]);

  const getExportParams = useCallback(() => {
    const param = form.getFieldsValue();
    const formattedParam = getValueByLabelInValue(param, [
      'warehouseIds',
      'supplierIds',
    ]);
    const searchData = handleFormatSearchData(formattedParam);
    const params = {
      queryCondition: {
        ...searchData,
      },
    };

    return params;
  }, [form]);

  const rowKeyByType = useCallback((type: PurchaseStatisticsDimensionType) => {
    switch (type) {
      case PurchaseStatisticsDimensionType['供应商']:
        return 'supplierId';
      case PurchaseStatisticsDimensionType['规格']:
        return 'skuId';
      case PurchaseStatisticsDimensionType['仓库']:
        return 'warehouseId';
      default:
        return '';
    }
  }, []);

  return (
    <BizTable
      search={{
        initialValues: getInitialValues(type),
        searchColumns,
        form,
        proportion: 4,
      }}
      requestConfig={{
        api: {
          url: billPurchaseCollectStatisticsQuery().url,
        },
        extraParams: {
          reportType: type,
        },
        beforeData: {
          beforeLabelInValueKeys: ['warehouseIds', 'supplierIds'],
          beforeSearchData: (searchData: CommonRecord) => {
            setSearchData(searchData);
            return handleFormatSearchData(searchData);
          },
        },
      }}
      exportConfig={{
        businessType: exportBusinessTypeMap[type],
        authId: '2173',
        getParams: getExportParams,
      }}
      toolbar={{
        left:
          headerData && !isLoading ? (
            <HeaderStatistics headerData={headerData} />
          ) : null,
      }}
      table={{
        tableRef,
        id: STATISTICS_TABLE_ID_MAP[type],
        rowKey: rowKeyByType(type),
        columns: tableColumns,
        rowSelection: false,
        wrapperClassName: 'px-sm',
      }}
      summaryData={summaryData}
    />
  );
}

export default PurchaseCollectTable;
