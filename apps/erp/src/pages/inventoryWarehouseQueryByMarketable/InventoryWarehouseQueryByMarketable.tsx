import { Flex, useDesignToken } from '@slt/base-ui';
import {
  BizTable,
  type BizTableColumnType,
  type BizTableRef,
} from '@slt/biz-ui';
import { useRef } from 'react';
import { useInventoryWarehouseQueryByMarketable } from './useInventoryWarehouseQueryByMarketable';
import { useTabRefresh } from '@/hooks/useTabRefresh';
import { saleDetailList, type StockDeliverDetailVO } from '@slt/services';
import { HeaderStatisticsDefaultText } from '@/components/biz';

//可销售库存占用明细
const InventoryWarehouseQueryByMarketable = () => {
  const tableRef = useRef<BizTableRef<StockDeliverDetailVO>>(null);
  useTabRefresh({
    refreshFunc: () => {
      tableRef.current?.reload();
    },
  });

  const {
    goodsSpuName,
    goodsSkuName,
    goodsSkuNo,
    summaryData,
    tableColumns,
    getShowName,
    getWarehouseName,
    beforeSearchData,
  } = useInventoryWarehouseQueryByMarketable();
  const token = useDesignToken();

  const toolbar = {
    left: (
      <Flex gap={30} align="center">
        <span>
          商品名称：
          <HeaderStatisticsDefaultText text={goodsSpuName} />
        </span>
        <span>
          规格名称：
          <HeaderStatisticsDefaultText text={goodsSkuName} />
        </span>
        <span>
          规格编码：
          <HeaderStatisticsDefaultText text={goodsSkuNo} />
        </span>
        <span>
          仓库：
          <HeaderStatisticsDefaultText text={getWarehouseName} ellipsis />
        </span>
        <span>
          仓库类型：
          <HeaderStatisticsDefaultText text={getShowName.warehouseType} />
        </span>
        <span>
          仓库分类：
          <HeaderStatisticsDefaultText
            text={getShowName.warehouseCategoryName}
          />
        </span>
      </Flex>
    ),
  };

  return (
    <Flex
      vertical
      style={{ backgroundColor: token.colorBgContainer }}
      className="h-full px-sm"
    >
      <BizTable
        requestConfig={{
          api: saleDetailList(),
          beforeData: {
            beforeSearchData,
            beforeLabelInValueKeys: ['warehouseCategoryId', 'warehouseType'],
          },
        }}
        table={{
          rowSelection: false,
          tableRef,
          id: 'InventoryWarehouseQuery',
          rowKey: 'id',
          columns: tableColumns as BizTableColumnType<StockDeliverDetailVO>[],
        }}
        summaryData={summaryData}
        showRowIndex
        search={false}
        toolbar={toolbar}
      />
    </Flex>
  );
};

export default InventoryWarehouseQueryByMarketable;
