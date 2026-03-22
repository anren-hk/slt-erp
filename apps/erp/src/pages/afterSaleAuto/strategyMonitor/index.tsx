import React from 'react';
import { StatisticsCard, DateRange } from '../components';
import { Flex, Typography, Form, ApiSelect } from '@slt/base-ui';
import { BizTable } from '@slt/biz-ui';
import { useColumns } from './useColumns';
import {
  omsAfterSaleStrategyMonitorOrderList,
  omsAfterSaleStrategyNameSelect,
} from '@slt/services';
import { useStrategyMonitor } from './useStrategyMonitor';
import dayjs from 'dayjs';

const StrategyMonitor: React.FC = () => {
  const { columns, searchColumns } = useColumns();
  const { form, onFieldsChange, statisticsData } = useStrategyMonitor();
  return (
    <Flex vertical gap={8} className="h-full">
      <Flex vertical gap={8} className="h-[200px] w-full bg-white p-base">
        <Flex justify="space-between" align="center">
          <Typography.Text className="text-lg font-strong">
            数据概览
          </Typography.Text>
          <Form
            enableUnsavedWarning={false}
            form={form}
            onFieldsChange={onFieldsChange}
          >
            <Flex gap={8} flex={1}>
              <Form.Item className="mb-0" name="strategyId" label="策略名称">
                <ApiSelect
                  request={omsAfterSaleStrategyNameSelect}
                  placeholder="请选择"
                  style={{ width: 120 }}
                  allowClear
                />
              </Form.Item>
              <Form.Item
                className="mb-0"
                name="strategyRangeDate"
                label="统计时间"
                //默认查询近7天的
                initialValue={[
                  dayjs().startOf('day').subtract(6, 'd'),
                  dayjs().endOf('day'),
                ]}
              >
                <DateRange />
              </Form.Item>
            </Flex>
          </Form>
        </Flex>
        <Flex gap={8} className="w-full flex-1">
          <StatisticsCard
            type="covered"
            orderCount={statisticsData.coveredCount}
            orderAmount={statisticsData.coveredAmount}
            orderRatio={statisticsData.coveredPercent}
            style={{ flex: 1 }}
          />
          <StatisticsCard
            type="uncovered"
            orderCount={statisticsData.notCoveredCount}
            orderAmount={statisticsData.notCoveredAmount}
            orderRatio={statisticsData.notCoveredPercent}
            style={{ flex: 1 }}
          />
        </Flex>
      </Flex>
      <Flex flex={1} className="h-full">
        <BizTable
          table={{
            id: 'afterSaleAutoStrategyMonitorList',
            columns: columns,
            rowKey: 'id',
            rowSelection: false,
            wrapperClassName: 'px-sm',
          }}
          search={{
            searchColumns: searchColumns,
          }}
          requestConfig={{
            api: omsAfterSaleStrategyMonitorOrderList,
            onBeforeRequest(params) {
              if (
                params?.executionTime &&
                Array.isArray(params?.executionTime)
              ) {
                const executionTime = params.executionTime as [
                  dayjs.Dayjs,
                  dayjs.Dayjs,
                ];
                params.executionTimeStart = executionTime[0]?.format(
                  'YYYY-MM-DD HH:mm:ss',
                );
                params.executionTimeEnd = executionTime[1]?.format(
                  'YYYY-MM-DD HH:mm:ss',
                );
              }
              return {
                ...params,
              };
            },
          }}
        />
      </Flex>
    </Flex>
  );
};

export default StrategyMonitor;
