import {
  Flex,
  Typography,
  message,
  ReloadOutlined,
  Row,
  Col,
  IconFont,
  Spin,
  SysTooltip,
  msgError,
} from '@slt/base-ui';
import { useQuery } from '@slt/net-query';
import { erpHomePageOrderData } from '@slt/services';
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import dayjs from 'dayjs';
import { useGlobalMenuList } from '@/store/system';
import { useSetState } from 'ahooks';
import { initSecondTodayRealTimeData, OrderTypeEnum } from './data';
import { OrderManagementTimeType } from '@/pages/order/orderManagement/constants';
import { formatDateAndTime } from '@slt/base-utils';

interface PageParams {
  orderPageParams?: {
    businessTypeList?: string[];
    timeType?: string;
    orderStatusList?: number[];
  };
  deliveryPageParams?: {
    businessTypeList?: string[];
    timeType?: string;
    orderStatusList?: number[];
  };
  saleAmountPageParams?: {
    businessTypeList?: string[];
    timeType?: string;
    orderStatusList?: number[];
  };
}

interface OrderDataItem {
  orderCount: number | string;
  deliveryCount: number | string;
  saleAmount: number | string;
}
interface FirstRowOrderDataItem {
  orderType: OrderTypeEnum;
  pageParams: PageParams;
  tips: ReactNode;
  levelTwoTips: {
    orderCount: ReactNode;
    deliveryCount: ReactNode;
    saleAmount: ReactNode;
  };
  data: OrderDataItem;
}

const orderTypeIconEnum = {
  [OrderTypeEnum.自营订单]: 'icon-icon_ziying',
  [OrderTypeEnum.分销订单]: 'icon-icon_fenxiao1',
  [OrderTypeEnum.代销订单]: 'icon-icon_daixiao',
  [OrderTypeEnum.供销订单]: 'icon-icon_gonghuo',
};

export const OrderModule = (props: {
  title: string;
  numberData: string | number;
  numColor: string;
  levelTwoTips?: string;
  clickHandle?: () => void;
}) => {
  const {
    title,
    numberData,
    numColor = '#1677FF',
    clickHandle,
    levelTwoTips,
  } = props;

  return (
    <Flex
      vertical
      gap={10}
      justify="center"
      align="center"
      className={typeof clickHandle === 'function' ? 'cursor-pointer' : ''}
      onClick={clickHandle}
    >
      <Typography.Text className="text-[20px]" style={{ color: numColor }}>
        {numberData}
      </Typography.Text>
      <Flex align="center">
        <Typography.Text className="text-[12px]" type="secondary">
          {title}
        </Typography.Text>
        {title === '销售金额（元）' ? (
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

export const TOPAGEERRORTIPS = '无该跳转页面权限，请联系管理员开通';
export const OrderCard = (props: {
  data: {
    deliveryCount: number | string;
    orderCount: number | string;
    saleAmount: number | string;
  };
  tips?: ReactNode;
  title: string;
  iconName: string;
  span?: number;
  pageParams?: PageParams;
  pagePermission?: {
    orderManagement: boolean;
    afterSaleOrderManagement: boolean;
  };
  levelTwoTips?: {
    orderCount: ReactNode;
    deliveryCount: ReactNode;
    saleAmount: ReactNode;
  };
}) => {
  const {
    data: { deliveryCount = 0, orderCount = 0, saleAmount = 0 },
    title,
    iconName,
    span = 12,
    tips = '',
    pageParams,
    pagePermission,
    levelTwoTips,
  } = props;
  const { openTab } = useOpenTab();

  const handleClick = useCallback(
    (tabSearch: MainTab['tabSearch']) => {
      if (pagePermission?.orderManagement) {
        openTab(routerMap.orderManagement.route, {
          tabSearch,
        });
      } else {
        msgError(TOPAGEERRORTIPS);
      }
    },
    [openTab, pagePermission?.orderManagement],
  );

  const dataList = useMemo(() => {
    return [
      {
        title: '订单数量',
        value: orderCount,
        onClick: () => {
          handleClick(pageParams?.orderPageParams);
        },
        levelTwoTips: levelTwoTips?.orderCount,
      },
      {
        title: '销售金额（元）',
        value: saleAmount,
        levelTwoTips: levelTwoTips?.saleAmount,
        onClick: () => {
          handleClick(pageParams?.saleAmountPageParams);
        },
      },
      {
        title: '已发货数量',
        value: deliveryCount,
        levelTwoTips: levelTwoTips?.deliveryCount,
        onClick: () => {
          handleClick(pageParams?.deliveryPageParams);
        },
      },
    ];
  }, [
    orderCount,
    levelTwoTips?.orderCount,
    levelTwoTips?.saleAmount,
    levelTwoTips?.deliveryCount,
    saleAmount,
    deliveryCount,
    handleClick,
    pageParams?.orderPageParams,
    pageParams?.saleAmountPageParams,
    pageParams?.deliveryPageParams,
  ]);

  return (
    <Col span={span} style={{ height: '33.33%' }}>
      <div className="py-xs pl-xs">
        <Flex gap={4} align="center">
          <IconFont type={iconName} className="text-lg" />
          <Typography.Text className="text-base">{title}</Typography.Text>
          <SysTooltip
            title={tips}
            placement="top"
            overlayInnerStyle={{ padding: '6px 12px' }}
          />
        </Flex>

        <Flex className="OrderModuleWrap mt-xs" gap={12} align="center">
          {dataList.map((val, key) => {
            const clickable = typeof val.onClick === 'function';

            return (
              <Flex
                key={key}
                vertical
                className={`flex-1 rounded-sm border-b-[2px] border-solid border-b-fill-quaternary bg-fill-quaternary p-sm hover:border-b-primary-border ${clickable ? 'cursor-pointer' : ''}`}
                onClick={val.onClick}
              >
                <Typography.Text className="text-[20px] text-primary">
                  {val.value}
                </Typography.Text>
                <Flex align="center">
                  <Typography.Text className="text-[12px]" type="secondary">
                    {val.title}
                  </Typography.Text>

                  <SysTooltip
                    title={val.levelTwoTips}
                    placement="top"
                    className="text-text-tertiary"
                  />
                </Flex>
              </Flex>
            );
          })}
        </Flex>
      </div>
    </Col>
  );
};

export const findPagePath = (tree: any[], targetPath: string): boolean => {
  for (const node of tree) {
    if (node.pagePath === targetPath) {
      return true;
    }
    if (node.children && node.children.length > 0) {
      if (findPagePath(node.children, targetPath)) {
        return true;
      }
    }
  }
  return false;
};

const TodayRealTimeData = () => {
  const menuList = useGlobalMenuList();

  const [pagePermission, setPagePermission] = useSetState({
    orderManagement: false,
    afterSaleOrderManagement: false,
  });

  useEffect(() => {
    setPagePermission({
      orderManagement: findPagePath(menuList, '/orderManagement'),
      afterSaleOrderManagement: findPagePath(
        menuList,
        '/afterSaleOrderManagement',
      ),
    });
  }, [menuList]);

  const {
    data: orderData,
    reload: orderDataReload,
    isLoading: orderDataLoading,
  } = useQuery(erpHomePageOrderData(), { noCache: true });

  const [firstRowOrderData, setFirstRowOrderData] = useState<
    FirstRowOrderDataItem[]
  >(initSecondTodayRealTimeData);

  const updateTime = () => {
    orderDataReload();
    message.success('数据已更新');
  };

  useEffect(() => {
    if (orderData?.data?.length) {
      const arrData = firstRowOrderData?.reduce(
        (pre: FirstRowOrderDataItem[], cur) => {
          const res = orderData?.data?.find(
            (val) => val.orderType === cur.orderType,
          );

          const orderManagementTimeValue = {
            timeType: OrderManagementTimeType.下单时间,
            [OrderManagementTimeType.下单时间]: [
              dayjs().startOf('day'),
              dayjs(orderData?.refreshTime),
            ],
            [`${OrderManagementTimeType.下单时间}Start`]: formatDateAndTime(
              dayjs().startOf('day'),
            ),
            [`${OrderManagementTimeType.下单时间}End`]: formatDateAndTime(
              orderData?.refreshTime,
            ),
          };

          pre.push({
            ...cur,
            pageParams: {
              orderPageParams: {
                ...cur.pageParams.orderPageParams,
                ...orderManagementTimeValue,
              },
              deliveryPageParams: {
                ...cur.pageParams.deliveryPageParams,
                ...orderManagementTimeValue,
              },
              saleAmountPageParams: {
                ...cur.pageParams.saleAmountPageParams,
                ...orderManagementTimeValue,
              },
            },
            data: { ...res } as OrderDataItem,
          });
          return pre;
        },
        [],
      );

      setFirstRowOrderData(arrData);
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orderData]);

  return (
    <>
      <div className="TodayRealTimeDataWrap relative min-h-[320px]">
        <div className="absolute left-[50%] top-[50%] z-[950] translate-x-[-50%] translate-y-[-50%]">
          <Spin spinning={!!orderDataLoading}> </Spin>
        </div>
        <Flex gap={2} align="center">
          <Typography.Title level={4}>今日订单统计</Typography.Title>
          <Flex gap={12} align="center">
            <SysTooltip
              title={<div>按照下单时间统计</div>}
              placement="top"
              overlayInnerStyle={{ padding: '6px 12px' }}
            />
            <Typography.Text
              className="cursor-pointer"
              type="secondary"
              onClick={updateTime}
            >
              <ReloadOutlined />
              &nbsp;&nbsp;更新至{orderData?.refreshTime}
            </Typography.Text>
          </Flex>
        </Flex>

        <Row className="bigCardWrap mt-[12px]" gutter={[8, 8]}>
          {firstRowOrderData?.map((val, index) => {
            return (
              <OrderCard
                data={val.data}
                key={index}
                levelTwoTips={val.levelTwoTips}
                tips={val.tips}
                pagePermission={pagePermission}
                pageParams={val.pageParams}
                title={OrderTypeEnum[val.orderType]}
                iconName={orderTypeIconEnum[val.orderType]}
              />
            );
          })}
        </Row>
      </div>
    </>
  );
};

export default TodayRealTimeData;
