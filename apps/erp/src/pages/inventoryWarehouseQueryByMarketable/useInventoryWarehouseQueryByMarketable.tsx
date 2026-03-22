import { useTabSearch, useTabSearchParams } from '@/store/system';
import type { IOption, TableColumnType } from '@slt/base-ui';
import { parseJSON, type CommonRecord } from '@slt/base-utils';

import { type QueryFormListItem } from '@slt/biz-ui';
import { useMutation } from '@slt/net-query';

import {
  saleDetailTotalData,
  type SaleDetailListParams,
  type StockDeliverDetailVO,
} from '@slt/services';
import { type CommonSelectEnumString } from '@slt/utils';
import { isNil } from 'lodash-es';

import { useCallback, useMemo, useState } from 'react';
import { getWarehouseShowName } from './utils';

export const useInventoryWarehouseQueryByMarketable = () => {
  const [summaryData, setSummaryData] = useState({ stockNum: 0 });

  const searchParams = useTabSearchParams();
  const { tabSearch, clear } = useTabSearch<{
    warehouseCategoryId?: IOption;
    warehouseType?: IOption;
  }>();

  const initValues = Object.fromEntries(searchParams);

  const {
    warehouseId,
    goodsSpuName,
    goodsSkuName,
    goodsSkuNo,
    warehouseCategoryId,
    warehouseType,
  } = useMemo(
    () => ({
      warehouseId: searchParams.get('warehouseId'),
      goodsSpuName: searchParams.get('goodsSpuName'),
      goodsSkuName: searchParams.get('goodsSkuName'),
      goodsSkuNo: searchParams.get('goodsSkuNo'),
      warehouseCategoryId: searchParams.get('warehouseCategoryId'),
      warehouseType: searchParams.get('warehouseType'),
    }),
    [searchParams],
  );

  const { mutate: getTotal } = useMutation(saleDetailTotalData);
  const searchColumns: QueryFormListItem[] = useMemo(() => {
    return [];
  }, []);

  const getWarehouseName = useMemo(() => {
    if (!isNil(warehouseId)) {
      const wareList = JSON.parse(
        decodeURIComponent(warehouseId),
      ) as CommonSelectEnumString[];
      return wareList?.map((v) => v.label)?.join(',');
    } else {
      return '';
    }
  }, [warehouseId]);

  const tableColumns = useMemo(() => {
    const columns: TableColumnType<StockDeliverDetailVO>[] = [
      {
        title: '单据日期',
        key: 'billDateTime',
        dataIndex: 'billDateTime',
        width: 'time',
      },
      {
        title: '单据编号',
        dataIndex: 'billNo',
        key: 'billNo',
        width: 'billNo',
      },
      {
        title: '单据类型',
        dataIndex: 'billTypeName',
        key: 'billTypeName',
      },
      {
        title: '业务类型',
        dataIndex: 'businessTypeName',
        key: 'businessTypeName',
      },
      {
        title: '仓库',
        key: 'warehouseName',
        dataIndex: 'warehouseName',
      },
      {
        title: '可销售库存占用',
        key: 'stockNum',
        dataIndex: 'stockNum',
        render: (_, record) => {
          return Number(record?.stockNum || 0);
        },
      },
    ];

    return columns;
  }, []);

  const getTotalData = useCallback(
    async (params: SaleDetailListParams) => {
      const res = await getTotal(params);
      if (res?.success && res?.data) {
        setSummaryData({
          stockNum: !isNil(res?.data) ? Math.abs(res.data) : 0,
        });
      }
    },
    [getTotal],
  );

  /**发送请求前的参数处理 */
  const beforeSearchData = useCallback(
    (params: CommonRecord) => {
      const { warehouseId, skuId } = initValues;
      const newParams: CommonRecord = {
        skuId,
        ...params,
      };

      if (warehouseId) {
        const wareList = parseJSON<CommonSelectEnumString[]>(
          decodeURIComponent(warehouseId),
        );
        const warehouseIdList = wareList?.map((v) => v.value);
        newParams.warehouseIdList = warehouseIdList;
      }

      if (warehouseCategoryId) {
        const warehouseCategoryLabelInValue = parseJSON<CommonSelectEnumString>(
          decodeURIComponent(warehouseCategoryId),
        );
        newParams.warehouseCategoryId = warehouseCategoryLabelInValue?.value;
      }
      if (warehouseType) {
        newParams.warehouseType = Number(warehouseType);
      }

      const filterParams = filterNullAndUndefinedByObject(newParams);
      void getTotalData(filterParams);
      return filterParams;
    },
    [getTotalData, initValues, warehouseCategoryId, warehouseType],
  );

  /**过滤掉里面为null或者undefined的值 */
  const filterNullAndUndefinedByObject = (obj: CommonRecord) => {
    for (const key in obj) {
      if (isNil(obj[key])) {
        delete obj[key];
      }
    }

    return obj;
  };

  const getShowName = useMemo(
    () => getWarehouseShowName(warehouseType, warehouseCategoryId),
    [warehouseType, warehouseCategoryId],
  );

  return {
    warehouseId,
    getWarehouseName,
    goodsSpuName,
    goodsSkuName,
    goodsSkuNo,
    warehouseType,
    warehouseCategoryId,
    summaryData,
    initValues,
    beforeSearchData,
    searchColumns,
    tableColumns,
    tabSearch,
    clearTabSearch: clear,
    getShowName,
  };
};
