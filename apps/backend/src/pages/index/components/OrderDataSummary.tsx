import {
  Flex,
  Typography,
  Row,
  Col,
  Spin,
  SysTooltip,
  IconFont,
} from '@slt/base-ui';

import { useQuery } from '@slt/net-query';
import { orderHistoryData } from '@slt/services';
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { TabDateTag } from './TabDateTag';
import {
  DateTypeEnum,
  OrderTypeEnum,
  initOrderData,
  orderTypeIconEnum,
} from './data';
import { useUserInfo } from '@/store/system';

export type RowOrderDTO = {
  orderType: OrderTypeEnum;
  levelTwoTips: string;
  tips: ReactNode;
  data: {
    orderCount?: number;
    deliveryCount?: number;
    saleAmount?: number;
  };
};

const OrderModule = (props: {
  title: string;
  numberData: string | number;
  numColor: string;
  levelTwoTips?: string;
}) => {
  const { title, numberData, numColor = '#1677FF', levelTwoTips = '' } = props;

  return (
    <Flex
      vertical
      gap={4}
      justify="center"
      className="flex-1 rounded-sm border-b-[2px] border-solid border-b-fill-quaternary bg-fill-quaternary p-sm hover:border-b-primary-border"
    >
      <Typography.Text className="text-[20px]" style={{ color: numColor }}>
        {numberData}
      </Typography.Text>
      <Flex align="center">
        <Typography.Text className="text-[12px]" type="secondary">
          {title}
        </Typography.Text>
        {title == '销售金额（元）' ? (
          <SysTooltip
            title={levelTwoTips}
            placement="top"
            className="text-text-tertiary"
          />
        ) : null}
      </Flex>
    </Flex>
  );
};

export const OrderCard = (props: {
  data: RowOrderDTO['data'];
  title: string;
  iconName: string;
  span?: number;
  tips?: ReactNode;
  levelTwoTips?: string;
}) => {
  const {
    data: { deliveryCount = 0, orderCount = 0, saleAmount = 0 },
    title,
    iconName,
    span = 12,
    tips = '',
    levelTwoTips = '',
  } = props;

  const dataList = useMemo(() => {
    const list =
      title === '原始订单'
        ? []
        : [
            {
              title: '已发货数量',
              value: deliveryCount,
            },
          ];
    return [
      {
        title: '订单数量',
        value: orderCount,
      },
      ...list,
      {
        title: '销售金额（元）',
        value: saleAmount,
      },
    ];
  }, [deliveryCount, orderCount, saleAmount, title]);

  return (
    <Col span={span}>
      <div className="p-xs">
        <Flex gap={4} align="center">
          <IconFont type={iconName} className="text-lg" />
          <Typography.Text className="text-base">{title}</Typography.Text>
          <SysTooltip title={tips} placement="top" />
        </Flex>
        <div className="mt-xs">
          <Flex gap={12}>
            {dataList.map((val, key) => {
              return (
                <OrderModule
                  key={key}
                  numColor="#1677FF"
                  title={val.title}
                  numberData={val.value}
                  levelTwoTips={levelTwoTips}
                />
              );
            })}
          </Flex>
        </div>
      </div>
    </Col>
  );
};

const OrderDataSummary = () => {
  const [dateRange, setDateRange] = useState(DateTypeEnum.昨日);
  const user = useUserInfo();
  const [firstRowOrderData, setFirstRowOrderData] =
    useState<RowOrderDTO[]>(initOrderData);

  const {
    data: orderHistory,
    reload: orderHistoryReload,
    isLoading: orderHistoryLoading,
  } = useQuery(
    orderHistoryData({ dateType: dateRange, tenantId: user?.tenantId }),
    {
      queryOptions: {
        enabled: !!user?.tenantId,
      },
    },
  );

  useEffect(() => {
    if (orderHistory?.length) {
      setFirstRowOrderData((preState) =>
        preState.reduce((pre: RowOrderDTO[], cur) => {
          const res = orderHistory?.find(
            (val) => val.orderType === cur.orderType,
          );
          pre.push({
            orderType: cur.orderType,
            data: { ...res },
            tips: cur.tips,
            levelTwoTips: cur.levelTwoTips,
          });
          return pre;
        }, []),
      );
    }
  }, [orderHistory]);

  return (
    <>
      <div className="relative">
        <div className="absolute left-[50%] top-[50%] z-[950] translate-x-[-50%] translate-y-[-50%]">
          <Spin spinning={orderHistoryLoading}> </Spin>
        </div>
        <Flex align="center" justify="space-between">
          <Flex gap={12} align="center">
            <Typography.Title level={4}>订单数据汇总</Typography.Title>

            <Typography.Text className="cursor-pointer" type="secondary">
              每天00:00:00统计前一天的数据
            </Typography.Text>
          </Flex>
          <TabDateTag dateRange={dateRange} setDateRange={setDateRange} />
        </Flex>
        <Row className="mt-xs" gutter={[8, 8]}>
          {firstRowOrderData?.map((val, index) => {
            return (
              <OrderCard
                data={val.data}
                span={
                  OrderTypeEnum[val.orderType] === '供销订单' ||
                  OrderTypeEnum[val.orderType] === '原始订单'
                    ? 12
                    : 8
                }
                tips={val.tips}
                key={index}
                title={OrderTypeEnum[val.orderType]}
                levelTwoTips={val.levelTwoTips}
                iconName={orderTypeIconEnum[val.orderType]}
              />
            );
          })}
        </Row>
      </div>
    </>
  );
};

export default OrderDataSummary;
