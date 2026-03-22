import { Col, Flex, Row, Spin, Typography, Image } from '@slt/base-ui';
import { useStyles } from '../Index.styles';
import { TabDateTag } from './TabDateTag';
import { useEffect, useState } from 'react';
import { summaryGetGoodsSummary, summaryGetUserData } from '@slt/services';
import { useQuery } from '@slt/net-query';
import { useUserInfo } from '@/store/system';
import { useSetState } from 'ahooks';
import { DateTypeEnum } from './data';

const OrderModule = (props: {
  title: string;
  numberData: string | number;
  bgColor?: string;
}) => {
  const { title, numberData, bgColor = '#F5FBFF' } = props;

  return (
    <Flex
      vertical
      gap={10}
      justify="center"
      align="center"
      className="rounded-sm py-[19px]"
      style={{ backgroundColor: bgColor }}
    >
      <Typography.Text className="text-[20px]">{numberData}</Typography.Text>
      <Typography.Text className="text-[12px]" type="secondary">
        {title}
      </Typography.Text>
    </Flex>
  );
};

export const AmountToAndGoodsData = () => {
  const { styles } = useStyles();
  const [orderData, setOrderData] = useSetState({
    addUser: 0,
    addCooperate: 0,
    endCooperation: 0,
  });
  const [goodsData, setGoodsData] = useSetState({
    addGoods: 0,
    online: 0,
    offline: 0,
  });

  const [amountToDateRange, setAmountToDateRange] = useState(DateTypeEnum.昨日);
  const [goodsDataDateRange, setGoodsDataDateRange] = useState(
    DateTypeEnum.昨日,
  );

  const user = useUserInfo();
  const { data: summaryGetUser, isLoading: summaryGetUserLoading } = useQuery(
    summaryGetUserData({
      dateType: amountToDateRange,
      tenantId: user?.tenantId,
    }),
    {
      queryOptions: {
        enabled: !!user?.tenantId,
      },
    },
  );

  const { data: summaryGetGoods, isLoading: summaryGetGoodsLoading } = useQuery(
    summaryGetGoodsSummary({
      dateType: goodsDataDateRange,
      tenantId: user?.tenantId,
    }),
    {
      queryOptions: {
        enabled: !!user?.tenantId,
      },
    },
  );

  useEffect(() => {
    setOrderData({
      ...summaryGetUser,
    });
  }, [summaryGetUser]);

  useEffect(() => {
    setGoodsData({
      ...summaryGetGoods,
    });
  }, [summaryGetGoods]);
  return (
    <Row gutter={8}>
      <Col span={12} className="relative">
        <div className="absolute left-[50%] top-[50%] z-[950] translate-x-[-50%] translate-y-[-50%]">
          <Spin spinning={summaryGetUserLoading}> </Spin>
        </div>
        <div className={styles.card}>
          <Flex align="center" justify="space-between">
            <Flex gap={12} align="center">
              <Typography.Title level={4}>用户统计</Typography.Title>
            </Flex>
            <TabDateTag
              dateRange={amountToDateRange}
              setDateRange={setAmountToDateRange}
            />
          </Flex>

          <Row justify="space-between" className="mt-[16px]" gutter={8}>
            <Col span={8}>
              <OrderModule
                title="新增注册用户数"
                numberData={orderData.addUser}
              />
            </Col>
            <Col span={8}>
              <OrderModule
                title="新增合作用户数"
                numberData={orderData.addCooperate}
              />
            </Col>
            <Col span={8}>
              <OrderModule
                bgColor="#FFFAF2"
                title="解除合作用户数"
                numberData={orderData.endCooperation}
              />
            </Col>
          </Row>
        </div>
      </Col>
      <Col span={12} className="relative">
        <div className="absolute left-[50%] top-[50%] z-[950] translate-x-[-50%] translate-y-[-50%]">
          <Spin spinning={summaryGetGoodsLoading}> </Spin>
        </div>
        <div className={styles.card}>
          <Flex align="center" justify="space-between">
            <Flex gap={12} align="center">
              <Typography.Title level={4}>商品统计</Typography.Title>
            </Flex>
            <TabDateTag
              dateRange={goodsDataDateRange}
              setDateRange={setGoodsDataDateRange}
            />
          </Flex>
          <Row justify="space-between" gutter={8} className="mt-[16px]">
            <Col span={8}>
              <OrderModule title="新增商品数" numberData={goodsData.addGoods} />
            </Col>
            <Col span={8}>
              <OrderModule title="上架商品数" numberData={goodsData.online} />
            </Col>
            <Col span={8}>
              <OrderModule
                bgColor="#FFFAF2"
                title="下架商品数"
                numberData={goodsData.offline}
              />
            </Col>
          </Row>
        </div>
      </Col>
    </Row>
  );
};
