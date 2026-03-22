import { useOpenTab } from '@/hooks/useOpenTab';
import { useTabRefresh } from '@/hooks/useTabRefresh';
import { routerMap } from '@/router/routerMap';
import { Button, Flex, Space, Typography } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import { BizTable, type BizTableRef } from '@slt/biz-ui';
import { useMutation } from '@slt/net-query';
import {
  stockInventoryOpeningListQueryUrl,
  stockInventoryOpeningTotalData,
  type InventoryOpeningVO,
  type StockInventoryOpeningListQueryParams,
  type StockInventoryOpeningTotalDataVO,
} from '@slt/services';
import { isNil } from 'lodash-es';
import {
  useCallback,
  useMemo,
  useRef,
  useState,
  type ReactElement,
} from 'react';
import { twMerge } from 'tailwind-merge';
import { getSearchColumns, getTableColumns } from './columns';
import { DisplayDimension } from './types';
import { useSegmentedValue } from '@/hooks/bizHooks';
import { ImportGoodsInitial } from './importGoodsInitial/ImportGoodsInitial';

/**
 * @description 期初库存
 * @author anye
 * @date 2025-01-06
 */
const InitialInventoryScreen = () => {
  const [totalCount, setTotalCount] =
    useState<StockInventoryOpeningTotalDataVO>();
  const { openTab } = useOpenTab();

  const { segmentedValue: dimension, onSegmentedValueChange } =
    useSegmentedValue<DisplayDimension>({
      module: 'initialInventory',
      initValue: DisplayDimension['商品库存(SPU)'],
    });

  const tableRef = useRef<BizTableRef<CommonRecord>>(null);

  const { mutate: mutateTotalData } = useMutation(
    stockInventoryOpeningTotalData,
  );

  const reload = () => {
    tableRef.current?.reload();
  };

  const beforeSearchData = useCallback(
    (
      params: StockInventoryOpeningListQueryParams,
    ): StockInventoryOpeningListQueryParams => {
      mutateTotalData(params)
        .then((res) => {
          if (!isNil(res.data)) {
            setTotalCount(res.data);
          }
        })
        .catch(() => {
          //
        });

      return params;
    },
    [mutateTotalData],
  );

  const updateDimension = useCallback(
    (val: DisplayDimension) => {
      tableRef.current?.setSelectedRows([]);
      tableRef.current?.reset();
      onSegmentedValueChange(val);
    },
    [onSegmentedValueChange],
  );

  const tableRowKey = useMemo(() => {
    switch (dimension) {
      case DisplayDimension['商品库存(SPU)']: {
        return 'goodsSpuId';
      }
      case DisplayDimension['规格库存(SKU)']: {
        return 'goodsSkuId';
      }
    }
  }, [dimension]);

  const leftToolbar = useMemo((): ReactElement => {
    return (
      <Space>
        <ImportGoodsInitial />
        <Button
          authId="63"
          type="default"
          onClick={() => {
            openTab(routerMap.goodsInfoAdd.route);
          }}
        >
          新增商品
        </Button>
      </Space>
    );
  }, [openTab]);

  const rightToolbar = useMemo((): ReactElement => {
    return (
      <Flex vertical={false} align="center">
        <Typography.Text className="text-warning">
          说明：修改期初库存和成本后，系统将会自动重算商品当前库存和成本
        </Typography.Text>
      </Flex>
    );
  }, []);

  const searchColumns = useMemo(() => {
    return getSearchColumns({ dimension, updateDimension });
  }, [dimension, updateDimension]);

  const tableColumns = useMemo(() => {
    return getTableColumns({ dimension, reload });
  }, [dimension]);

  useTabRefresh({ refreshFunc: reload });

  return (
    <div className="h-full w-full">
      <BizTable
        key={dimension}
        table={{
          id: `1736150406${dimension}`,
          wrapperClassName: twMerge('px-sm'),
          columns: tableColumns,
          rowKey: (record: InventoryOpeningVO, index) => {
            return `${record[tableRowKey]}_${record.warehouseId}_${index}`;
          },
          tableRef,
          rowSelection: false,
        }}
        summaryData={{
          number: totalCount?.numberTotal,
          amount: totalCount?.amountTotal,
        }}
        search={{ searchColumns }}
        requestConfig={{
          api: { url: stockInventoryOpeningListQueryUrl },
          extraParams: { dimension: Number(dimension) },
          beforeData: { beforeSearchData },
        }}
        toolbar={{ left: leftToolbar, right: rightToolbar }}
      />
    </div>
  );
};

export default InitialInventoryScreen;
