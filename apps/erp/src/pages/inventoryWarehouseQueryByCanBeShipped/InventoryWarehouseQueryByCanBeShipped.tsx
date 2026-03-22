import { Flex, useDesignToken } from '@slt/base-ui';
import {
  BizTable,
  type BizTableColumnType,
  type BizTableRef,
} from '@slt/biz-ui';
import { useCallback, useRef } from 'react';
import { useInventoryWarehouseQueryByCanBeShipped } from './useInventoryWarehouseQueryByCanBeShipped';
import { useTabRefresh } from '@/hooks/useTabRefresh';
import { deliverDetailList, type StockDeliverDetailVO } from '@slt/services';
import { HeaderStatisticsDefaultText } from '@/components/biz';

//可发货库存占用明细
const InventoryWarehouseQueryByCanBeShipped = () => {
  const tableRef = useRef<BizTableRef<StockDeliverDetailVO>>(null);
  useTabRefresh({
    refreshFunc: () => {
      tableRef.current?.reload();
    },
  });
  const reloadTable = useCallback(() => {
    tableRef.current?.reload();
  }, [tableRef]);

  const {
    goodsSpuName,
    goodsSkuName,
    goodsSkuNo,
    summaryData,
    tableColumns,
    getWarehouseName,
    getShowName,
    beforeSearchData,
  } = useInventoryWarehouseQueryByCanBeShipped(reloadTable);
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
          api: deliverDetailList(),
          beforeData: {
            beforeSearchData,
          },
        }}
        table={{
          rowSelection: false,
          tableRef,
          id: 'InventoryWarehouseQuery',
          rowKey: 'id',
          columns: tableColumns as BizTableColumnType<StockDeliverDetailVO>[],
        }}
        search={false}
        summaryData={summaryData}
        showRowIndex
        toolbar={toolbar}
      />
    </Flex>
  );
};

export default InventoryWarehouseQueryByCanBeShipped;
