import { useMemo } from 'react';
import { Checkbox, Flex, IconFont, Spin, TypographyV2 } from '@slt/base-ui';
import { BizTable, ExportBusinessType } from '@slt/biz-ui';
import { omsOrderFinanceStatisticsPage } from '@slt/services';
import { enumToOptions, getDateTimeRangesMap } from '@slt/utils';
import { OrderSaleStatisticsContextProvider } from './context/PageContext';
import { useOrderSaleStatistics } from './hooks/useOrderSaleStatistics';
import { GroupFieldEnum } from './constants';
import { StatisticsItem } from './components/StatisticsItem';
import { authIdsMap } from '@/constants/authIds';
import { formatDateAndTime } from '@slt/base-utils';

const OrderSaleStatistics = () => {
  const {
    loading,
    tableRef,
    searchColumns,
    columns,
    form,
    groupFieldList,
    statisticsHeadTotal,
    statisticsTotal,
    setLoading,
    beforeSearchData,
    beforeListData,
    onGroupFieldChange,
  } = useOrderSaleStatistics();

  const values = useMemo(() => {
    return {
      tableRef,
      form,
    };
  }, [form, tableRef]);

  const toolbarTop = useMemo(() => {
    return (
      <>
        <Flex className="p-sm pt-xs">
          <Spin spinning={loading}>
            查询维度：
            <Checkbox.Group
              options={enumToOptions(GroupFieldEnum)}
              value={groupFieldList}
              onChange={onGroupFieldChange}
            />
          </Spin>
        </Flex>
        <div className="mb-xs h-[8px] w-full bg-fill-tertiary" />
      </>
    );
  }, [groupFieldList, loading, onGroupFieldChange]);

  const toolbarLeft = useMemo(() => {
    return (
      <Flex className="bg-white px-sm" align="center">
        <TypographyV2.Text wrapClassName="!w-auto">合计：</TypographyV2.Text>
        <Flex gap={24}>
          <StatisticsItem
            title="销售订单数"
            value={statisticsHeadTotal?.saleOrderNum}
            icon={<IconFont type="icon-xiaoshoudingdanshu" />}
          />
          <StatisticsItem
            title="订单金额"
            value={statisticsHeadTotal?.amount}
            icon={<IconFont type="icon-yingshou2" />}
            unit="￥"
          />
          <StatisticsItem
            title="实发订单数"
            value={statisticsHeadTotal?.deliverySaleOrderNum}
            icon={<IconFont type="icon-shifadingdanshu" />}
          />
          <StatisticsItem
            title="实发订单金额"
            value={statisticsHeadTotal?.deliveryAmount}
            icon={<IconFont type="icon-yishou" />}
            unit="￥"
          />
        </Flex>
      </Flex>
    );
  }, [
    statisticsHeadTotal?.amount,
    statisticsHeadTotal?.deliveryAmount,
    statisticsHeadTotal?.deliverySaleOrderNum,
    statisticsHeadTotal?.saleOrderNum,
  ]);

  return (
    <OrderSaleStatisticsContextProvider value={values}>
      <BizTable
        requestConfig={{
          needHandleBatchQuery: false,
          api: omsOrderFinanceStatisticsPage(),
          extraParams: {
            groupFieldList: groupFieldList as unknown as number,
          },
          beforeData: {
            beforeSearchData,
            beforeListData,
          },
          onRequestFinally: () => setLoading(false),
        }}
        search={{
          searchColumns,
          form,
          layout: 'vertical',
          initialValues: {
            createTime: getDateTimeRangesMap()?.last30Days,
            createTimeStart: formatDateAndTime(
              getDateTimeRangesMap()?.last30Days?.[0],
            ),
            createTimeEnd: formatDateAndTime(
              getDateTimeRangesMap()?.last30Days?.[1],
            ),
          },
        }}
        exportConfig={{
          businessType: ExportBusinessType.订单销售统计导出,
          authId: authIdsMap.orderSaleStatistics.export,
        }}
        toolbar={{
          top: toolbarTop,
          left: toolbarLeft,
        }}
        table={{
          id: '1762219163',
          rowKey: 'id',
          tableRef,
          columns,
          autoRowClickStyle: true,
          rowSelection: false,
          virtual: true,
        }}
        summaryData={statisticsTotal}
        bottomView={null}
        tableWrapperClassName="mx-xs"
      />
    </OrderSaleStatisticsContextProvider>
  );
};

export default OrderSaleStatistics;
