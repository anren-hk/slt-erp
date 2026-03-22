import { Flex, Form, RangePicker, Typography } from '@slt/base-ui';
import { useStyles } from '../styles';
import { useMemo, useState } from 'react';
import dayjs, { type Dayjs } from 'dayjs';
import { DataContent } from './DataContent';
import { DataTitle } from './DataTitle';
import { useCloudWarehouseConsoleContext } from '../context/store';
import { useWarehouseData } from '../hooks/useWarehouseData';
import { AppKeyConfigTypeEnum } from '../utils';
import { defaultDateFormat } from '@slt/base-utils';
import { useOwnerWarehouseMethod } from '../hooks/useOwnerWarehouseMethod';

/** 我是货主---云仓数据 */
type TimeValue = 'today' | 'yesterday' | 'last7Days';

export const OwnerWarehouseData = () => {
  const [activeTime, setActiveTime] = useState<TimeValue | null>('last7Days');

  const { activeWarehouse } = useCloudWarehouseConsoleContext();

  const { styles, cx } = useStyles();

  const [form] = Form.useForm();

  const date = Form.useWatch('date', form);

  const [startTime, endTime] = useMemo(() => {
    return (
      date?.map((item: Dayjs) => item.format(defaultDateFormat.time)) ?? []
    );
  }, [date]);

  const statisticData = useWarehouseData(
    AppKeyConfigTypeEnum.WMS,
    activeWarehouse?.id,
    activeWarehouse?.warehouseId,
    startTime,
    endTime,
  );

  const onTimeChange = (value: TimeValue) => {
    setActiveTime(value);

    switch (value) {
      case 'today':
        form.setFieldsValue({
          date: [dayjs().startOf('day'), dayjs().endOf('day')],
        });
        break;
      case 'yesterday':
        form.setFieldsValue({
          date: [
            dayjs().subtract(1, 'day').startOf('day'),
            dayjs().subtract(1, 'day').endOf('day'),
          ],
        });
        break;
      case 'last7Days':
        form.setFieldsValue({
          date: [
            dayjs().subtract(6, 'day').startOf('day'),
            dayjs().endOf('day'),
          ],
        });
        break;
    }
  };

  const {
    handleWaitReviewPush,
    handlePushed,
    handleWaitCloudWarehouseDelivery,
    handleDelivered,
    handleDeliverWillTimeout,
    handleOrderPushFailure,
    handleCancelFailure,
    handleAfterSalePushFailure,
    handleDeliverFailure,
    handleWaitCloudWarehouseReceive,
    handleReceiveWillTimeout,
  } = useOwnerWarehouseMethod({
    startTime,
    endTime,
  });

  return (
    <Flex
      vertical
      gap={24}
      className={cx('h-full w-full p-sm', styles.ownerWarehouseData)}
    >
      <Flex justify="flex-end" gap={12} className="py-xxs">
        <Flex gap={8} align="center">
          <Typography.Text
            className={cx(
              'cursor-pointer rounded-xs border border-border px-xs py-[2px]',
              activeTime === 'today' &&
                'border-primary-active text-primary-active',
            )}
            onClick={() => onTimeChange('today')}
          >
            今天
          </Typography.Text>
          <Typography.Text
            className={cx(
              'cursor-pointer rounded-xs border border-border px-xs py-[2px]',
              activeTime === 'yesterday' &&
                'border-primary-active text-primary-active',
            )}
            onClick={() => onTimeChange('yesterday')}
          >
            昨天
          </Typography.Text>
          <Typography.Text
            className={cx(
              'cursor-pointer rounded-xs border border-border px-xs py-[2px]',
              activeTime === 'last7Days' &&
                'border-primary-active text-primary-active',
            )}
            onClick={() => onTimeChange('last7Days')}
          >
            近七日
          </Typography.Text>
        </Flex>
        <Form enableUnsavedWarning={false} form={form}>
          <Form.Item
            label="统计日期"
            name="date"
            initialValue={[
              dayjs().subtract(6, 'day').startOf('day'),
              dayjs().endOf('day'),
            ]}
          >
            <RangePicker
              allowClear={false}
              onChange={() => setActiveTime(null)}
            />
          </Form.Item>
        </Form>
      </Flex>
      <Flex vertical flex={1} gap={48}>
        <Flex gap={124}>
          <Flex vertical flex={1} gap={16}>
            <DataTitle>订单发货</DataTitle>
            <Flex justify="space-between">
              <DataContent
                title="待审核推送"
                value={statisticData.pendingApprove}
                type="success"
                onClick={handleWaitReviewPush}
              />
              <DataContent
                title="已推送"
                value={statisticData.pushed}
                type="success"
                onClick={handlePushed}
              />
              <DataContent
                title="待云仓发货"
                value={statisticData.shipping}
                type="success"
                onClick={handleWaitCloudWarehouseDelivery}
              />
              <DataContent
                title="已发货"
                value={statisticData.shipped}
                type="success"
                onClick={handleDelivered}
              />
            </Flex>
          </Flex>
          <Flex vertical flex={1} gap={16}>
            <DataTitle>售后收货</DataTitle>
            <Flex justify="space-between">
              <DataContent
                title="待云仓收货"
                value={statisticData.waitReceive}
                type="success"
                onClick={handleWaitCloudWarehouseReceive}
              />
            </Flex>
          </Flex>
        </Flex>
        <Flex gap={124}>
          <Flex vertical flex={1} gap={16}>
            <DataTitle>失败监控</DataTitle>
            <Flex justify="space-between">
              <DataContent
                title="订单推单失败"
                value={statisticData.orderPushFailure}
                type="error"
                onClick={handleOrderPushFailure}
              />
              <DataContent
                title="售后推单失败"
                value={statisticData.afterSalesPushFailure}
                type="error"
                onClick={handleAfterSalePushFailure}
              />
              <DataContent
                title="发货失败"
                value={statisticData.shippedFail}
                type="error"
                onClick={handleDeliverFailure}
              />
              <DataContent
                title="取消失败"
                value={statisticData.cancelFailure}
                type="error"
                onClick={handleCancelFailure}
              />
            </Flex>
          </Flex>
          <Flex vertical flex={1} gap={16}>
            <DataTitle>超时预警</DataTitle>
            <Flex justify="space-between">
              <DataContent
                title="收货即将超时"
                value={statisticData.receiptTimeout}
                type="error"
                onClick={handleReceiveWillTimeout}
              />
            </Flex>
          </Flex>
        </Flex>
        <Flex gap={124}>
          <Flex vertical flex={1} gap={16}>
            <DataTitle>超时预警</DataTitle>
            <Flex justify="space-between">
              <DataContent
                title="发货即将超时"
                value={statisticData.deliveryTimeout}
                type="error"
                onClick={handleDeliverWillTimeout}
              />
            </Flex>
          </Flex>
        </Flex>
      </Flex>
    </Flex>
  );
};
