import { BizTable, ExportBusinessType, type BizTableRef } from '@slt/biz-ui';
import {
  DimensionTypeEnum,
  type DetailTabSearchParams,
  type InventoryReportTableProps,
} from '../types';
import { getDateTimeRangesMap } from '@slt/utils';
import { useReportTableColumns } from '../hooks/useReportTableColumns';
import { Form, Typography } from '@slt/base-ui';
import { useCallback, useRef } from 'react';
import {
  stockInventoryReportPageQuery,
  type StockInventoryReportPageQueryDTO,
  type StockInventoryReportPageQueryParams,
} from '@slt/services';
import { useState } from 'react';
import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import { authIdsMap } from '@/constants/authIds';

export const InventoryReportTable = ({ type }: InventoryReportTableProps) => {
  const [form] = Form.useForm<StockInventoryReportPageQueryParams>();
  const tableRef = useRef<BizTableRef<StockInventoryReportPageQueryDTO>>(null);
  const [searchParams, setSearchParams] =
    useState<StockInventoryReportPageQueryParams>();
  const { openTab } = useOpenTab();

  const handleToDetail = useCallback(
    (record: StockInventoryReportPageQueryDTO) => {
      const {
        billDateTime,
        billDateTimeStart,
        billDateTimeEnd,
        warehouseIdList,
        warehouseCategoryId,
        warehouseType,
      } = searchParams || {};

      const tabSearch: DetailTabSearchParams = {
        billDateTime,
        billDateTimeStart,
        billDateTimeEnd,
        warehouseIdList,
        warehouseCategoryId,
        warehouseType,
        skuId: {
          label: record.goodsSkuName ?? '',
          value: record.skuId ?? '',
        },
      };
      if (type === DimensionTypeEnum.SkuWarehouse) {
        tabSearch.warehouseIdList = [record.warehouseId];
      }

      openTab(routerMap.inAndOutWarehouseDetail.route, {
        tabSearch,
      });
    },
    [type, searchParams, openTab],
  );

  const handleToManualRecalculateCost = () => {
    openTab(routerMap.manualRecalculateCost.route);
  };

  const { searchColumns, tableColumns } = useReportTableColumns({
    type,
    handleToDetail,
  });

  const beforeSearchData = useCallback(
    (params: StockInventoryReportPageQueryParams) => {
      setSearchParams(params);
      return params;
    },
    [],
  );

  return (
    <BizTable
      search={{
        initialValues: {
          billDateTime: getDateTimeRangesMap().last7Days,
          billDateTimeStart: getDateTimeRangesMap().last7Days[0].format(
            'YYYY-MM-DD HH:mm:ss',
          ),
          billDateTimeEnd: getDateTimeRangesMap().last7Days[1].format(
            'YYYY-MM-DD HH:mm:ss',
          ),
        },
        searchColumns,
        form,
        // proportion: 4,
      }}
      requestConfig={{
        api: {
          url: stockInventoryReportPageQuery().url,
        },
        extraParams: {
          separateWarehouse: type === DimensionTypeEnum.Sku ? false : true,
        },
        beforeData: {
          beforeLabelInValueKeys: [
            'warehouseIdList',
            'goodsSkuIdList',
            'warehouseCategoryId',
          ],
          beforeSearchData,
        },
      }}
      toolbar={{
        left: (
          <Typography.Text type="secondary">
            注：如果在产生业务后执行了修改期初库存数量及成本插单/修单/删单，采用T+1的算法，库存及成本需要在第二天才会更新显示为最新成本
            <Typography.Link
              className="ml-base"
              onClick={handleToManualRecalculateCost}
            >
              去手工核算最新库存及成本
            </Typography.Link>
          </Typography.Text>
        ),
      }}
      exportConfig={{
        businessType: ExportBusinessType.进销存报表导出,
        authId: authIdsMap.inventoryManagementReport.export,
        exportExtraParams: {
          dynamicHeader: true,
        },
      }}
      table={{
        tableRef,
        id: 'inventoryReportTable_' + type,
        rowKey: 'uniqueId',
        columns: tableColumns,
        rowSelection: false,
        wrapperClassName: 'px-sm',
        virtual: true,
      }}
    />
  );
};
