import { useMemo, useState } from 'react';
import { EditableTable, Flex, ReloadOutlined } from '@slt/base-ui';
import { getColumns, summaryData } from './columns';
import { useSkuInfo } from './useSkuInfo';
import type { SaleOrderGoodsDetailDTO } from '@slt/services';
import { useCostAuthContext } from '@/components/context/CostAuthContextProvider';
import { withSummaryCostAuth } from '@/utils/globalAuth';

const tableId = 'systemOrderSkuList';

export const SkuInfo = () => {
  const [currentRow, setCurrentRow] = useState<SaleOrderGoodsDetailDTO>();
  const {
    isOrderCombinedGoodsDetail,
    orderStatus,
    hasAuth,
    isLoading,
    dataSource,
    orderBillBusinessType,
    onTerminateOrCancelDeliverGoods,
    onDeleteGoodsInfo,
    onChangeDetailGoods,
    onChangeGoodsInfo,
    onReload,
    onGoodsNumValidate,
    onMarkVirtualDelivery,
  } = useSkuInfo();

  const { costVisible } = useCostAuthContext();

  const columns = useMemo(
    () =>
      getColumns({
        costVisible,
        currentRow,
        hasAuth,
        orderBillBusinessType,
        orderStatus,
        isOrderCombinedGoodsDetail,
        onTerminateOrCancelDeliverGoods,
        onDeleteGoodsInfo,
        onChangeDetailGoods,
        onChangeGoodsInfo,
        onReload,
        onGoodsNumValidate,
        onMarkVirtualDelivery,
      }),
    [
      costVisible,
      currentRow,
      hasAuth,
      orderBillBusinessType,
      orderStatus,
      isOrderCombinedGoodsDetail,
      onTerminateOrCancelDeliverGoods,
      onDeleteGoodsInfo,
      onChangeDetailGoods,
      onChangeGoodsInfo,
      onReload,
      onGoodsNumValidate,
      onMarkVirtualDelivery,
    ],
  );

  const summaryDataWithCostAuth = useMemo(() => {
    return withSummaryCostAuth(summaryData, {
      costAuthKeys: ['purchaseAmount'],
      costVisible,
    });
  }, [costVisible]);

  return (
    <Flex vertical className="h-full">
      <Flex justify="end" align="center">
        <div
          onClick={() => onReload(false)}
          className="mb-xs mr-xxs cursor-pointer select-none text-primary"
          title="刷新"
        >
          <ReloadOutlined className="mr-[2px]" />
        </div>
      </Flex>
      <EditableTable
        id={tableId}
        rowKey="id"
        columnsSetting
        resizableHeader
        loading={isLoading}
        columns={columns}
        summaryData={summaryDataWithCostAuth}
        dataSource={dataSource}
        pagination={false}
        virtual
        autoScrollY
        onRow={(record) => {
          return {
            onClick: () => {
              setCurrentRow(record);
            },
          };
        }}
        showPopoverFormItem={false}
      />
    </Flex>
  );
};
