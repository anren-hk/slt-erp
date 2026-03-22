import { Flex, Table, Typography, type TableColumnType } from '@slt/base-ui';
import { TabDateTag } from './TabDateTag';
import { useEffect, useState } from 'react';
import { orderSummaryData } from '@slt/services';
import { useUserInfo } from '@/store/system';
import { useQuery } from '@slt/net-query';
import { DateTypeEnum } from './data';
import type { CommonRecord } from '@slt/base-utils';

const columns: TableColumnType<CommonRecord>[] = [
  {
    dataIndex: 'rowIndex',
    key: 'rowIndex',
    width: 150,
    render: (_, record, index) => {
      return record.rowIndex ? record.rowIndex : index + 1;
    },
  },
  {
    title: '平台名称',
    key: 'platformTypeName',
    width: '30%',
  },
  {
    title: '单量',
    key: 'orderCount',
    width: '30%',
  },
  {
    title: '占比（%）',
    width: '30%',
    key: 'percentage',
    render: (value) => `${value}%`,
  },
];

export const MoreContent = () => {
  const [dateRange, setDateRange] = useState(DateTypeEnum.昨日);
  const [dataSource, setDataSource] = useState([]);
  const user = useUserInfo();
  const {
    data: orderSummary,
    reload: orderSummaryDataReload,
    isLoading: orderSummaryDataLoading,
  } = useQuery(
    orderSummaryData({ dateType: dateRange, tenantId: user?.tenantId }),
    {
      queryOptions: {
        enabled: !!user?.tenantId,
      },
    },
  );

  useEffect(() => {
    if (orderSummary?.length) {
      setDataSource(orderSummary);
    }
  }, [orderSummary]);

  return (
    <>
      <Flex justify="space-between" align="center" gap="small">
        <Typography.Title level={4}>平台单量统计</Typography.Title>
        <TabDateTag dateRange={dateRange} setDateRange={setDateRange} />
      </Flex>

      <Table
        columnsSetting
        className="mt-[16px]"
        rowKey="id"
        // scroll={{ y: '100%' }}
        id="id"
        loading={orderSummaryDataLoading}
        columns={columns}
        dataSource={dataSource}
        pagination={false}
      />
    </>
  );
};
