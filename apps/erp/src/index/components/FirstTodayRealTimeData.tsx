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
  Condition,
} from '@slt/base-ui';
import { useQuery } from '@slt/net-query';
import {
  erpHomePageAfterSalesAgency,
  erpHomePageCustomerCooperationData,
  erpHomePageOrderAgency,
  omsAfterSalesBillOrderEnumQuery,
} from '@slt/services';
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { isEmpty } from 'lodash-es';
import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import dayjs from 'dayjs';
import { useGlobalMenuList, useUserInfo } from '@/store/system';
import { useSetState } from 'ahooks';
import {
  OrderManagementTimeType,
  OrderStatus,
} from '@/pages/order/orderManagement/constants';
import { platformDeliveryStatusOptions } from '@/pages/order/orderManagement/constants';
import { InvokeResultEnum } from '@/pages/qimenLogScreen/useQimenLogScreen';
import {
  CooperativeStatusEnum,
  TimeoutPeriodOptions,
  UserType,
} from '@slt/utils';
import {
  AfterSaleStatusType,
  RefundExceptionStatus,
} from '@/pages/afterSaleOrderManagement/afterSaleOrderList/constants';
import { formatDateAndTime } from '@slt/base-utils';

interface OrderAgencyItem {
  orderType: OrderTypeEnum;
  tips: ReactNode;
  data: {
    examine?: DataItem;
    sendOutGoods?: DataItem;
    timeout?: DataItem;
    abnormal?: DataItem;
    examineSupplier?: DataItem;
    examineCustomer?: DataItem;
    approachingTimeout?: DataItem;
    qimenFailed?: DataItem;
    sendFailedGoods?: DataItem;
  };
}

interface AfterSalesAgencyItem {
  orderType: OrderTypeEnum;
  tips: ReactNode;
  data: {
    examine?: DataItem;
    sendOutGoods?: DataItem;
    timeout?: DataItem;
    abnormal?: DataItem;
  };
}

interface CustomersAndSuppliersItem {
  orderType: OrderTypeEnum;
  tips?: ReactNode;
  data: {
    examineSupplier?: DataItem;
    examineCustomer?: DataItem;
  };
}

interface PagePermission {
  orderManagement: boolean;
  afterSaleOrderManagement: boolean;
  qimenLog: boolean;
  distributorMgmt: boolean;
  supplierMgmt: boolean;
}

interface PageParams {
  orderPageParams?: {
    businessTypeList?: string[];
  };
  deliveryPageParams?: {
    orderStatusList?: number[];
  };
}

enum OrderTypeEnum {
  '订单待办' = 1,
  '售后待办' = 2,
  '合作待办' = 3,
  '供应商待办' = 4,
}

const orderTypeIconEnum = {
  [OrderTypeEnum.订单待办]: 'icon-dingdanguanli',
  [OrderTypeEnum.售后待办]: 'icon-shouhouguanli',
  [OrderTypeEnum.合作待办]: 'icon-icon_daixiao',
  [OrderTypeEnum.供应商待办]: 'icon-icon_gonghuo',
};

export const TOPAGEERRORTIPS = '无该跳转页面权限，请联系管理员开通';

interface DataItem {
  value?: number | string;
  toPage?: string;
  pageParams?: Record<string, any>;
  pagePermissionFiled?: keyof PagePermission;
  levelTwoTips?: ReactNode;
}

interface DataListItem {
  title: string;
  numColor?: string;
  value?: number | string;
  onClick: () => void;
  tips?: ReactNode;
}

const OrderCard = (props: {
  data: {
    examine?: DataItem;
    sendOutGoods?: DataItem;
    timeout?: DataItem;
    abnormal?: DataItem;
    examineSupplier?: DataItem;
    examineCustomer?: DataItem;
    approachingTimeout?: DataItem;
    qimenFailed?: DataItem;
    sendFailedGoods?: DataItem;
  };
  tips?: ReactNode;
  title: string;
  iconName: string;
  span?: number;
  pageParams?: PageParams;
  pagePermission: PagePermission;
  levelTwoTips?: string;
  type?: string;
}) => {
  const {
    data,
    title,
    iconName,
    span = 12,
    tips = '',
    pagePermission,
    type,
  } = props;
  const { openTab } = useOpenTab();
  const { tenantType } = useUserInfo() || {};

  const {
    examine,
    sendOutGoods,
    abnormal,
    timeout,
    examineSupplier,
    examineCustomer,
    approachingTimeout,
    qimenFailed,
    sendFailedGoods,
  } = data;

  const handleTabNavigation = useCallback(
    (
      toPage?: string,
      tabSearch?: Record<string, any>,
      pagePermissionStr: keyof PagePermission | '' = '',
    ) => {
      if (pagePermissionStr && pagePermission[pagePermissionStr]) {
        if (toPage) {
          openTab(toPage, {
            tabSearch,
          });
        }
      } else {
        msgError(TOPAGEERRORTIPS);
      }
    },
    [pagePermission, openTab],
  );

  const orderList = useMemo(() => {
    if (type === 'orderAgency') {
      return [
        {
          title: '发货失败',
          numColor: '#FF4D4F',
          value: sendFailedGoods?.value,
          onClick: () => {
            handleTabNavigation(
              sendFailedGoods?.toPage,
              sendFailedGoods?.pageParams,
              sendFailedGoods?.pagePermissionFiled,
            );
          },
          tips: sendFailedGoods?.levelTwoTips,
        },
        {
          title: '奇门处理失败',
          numColor: '#FF4D4F',
          value: qimenFailed?.value,
          onClick: () => {
            handleTabNavigation(
              qimenFailed?.toPage,
              qimenFailed?.pageParams,
              qimenFailed?.pagePermissionFiled,
            );
          },
          tips: qimenFailed?.levelTwoTips,
        },
        {
          title: '发货即将超时',
          numColor: '#FF4D4F',
          value: approachingTimeout?.value,
          onClick: () => {
            handleTabNavigation(
              approachingTimeout?.toPage,
              approachingTimeout?.pageParams,
              approachingTimeout?.pagePermissionFiled,
            );
          },
          tips: approachingTimeout?.levelTwoTips,
        },
      ];
    }
    return [];
  }, [
    approachingTimeout,
    sendFailedGoods,
    qimenFailed,
    handleTabNavigation,
    type,
  ]);

  const dataList = useMemo(() => {
    if (type === 'orderAgency' || type === 'afterSalesAgency') {
      return [
        {
          title: '待审核',
          numColor: '#1677FF',
          value: examine?.value,
          onClick: () => {
            handleTabNavigation(
              examine?.toPage,
              examine?.pageParams,
              examine?.pagePermissionFiled,
            );
          },
        },
        {
          title: type === 'orderAgency' ? '待发货' : '待收货',
          value: sendOutGoods?.value,
          numColor: '#FAAD14',
          onClick: () => {
            handleTabNavigation(
              sendOutGoods?.toPage,
              sendOutGoods?.pageParams,
              sendOutGoods?.pagePermissionFiled,
            );
          },
        },
        ...orderList,
        {
          title: title === '订单待办' ? '发货超时' : '售后超时',
          value: timeout?.value,

          onClick: () => {
            handleTabNavigation(
              timeout?.toPage,
              timeout?.pageParams,
              timeout?.pagePermissionFiled,
            );
          },
          numColor: '#FF4D4F',
        },
        {
          title: title === '订单待办' ? '异常订单' : '售后异常',

          value: abnormal?.value,
          numColor: '#820014',
          onClick: () => {
            handleTabNavigation(
              abnormal?.toPage,
              abnormal?.pageParams,
              abnormal?.pagePermissionFiled,
            );
          },
        },
      ];
    } else {
      return [
        {
          title: '待审核供应商',
          value: examineSupplier?.value,
          numColor: '#FAAD14',
          onClick: () => {
            handleTabNavigation(
              examineSupplier?.toPage,
              examineSupplier?.pageParams,
              examineSupplier?.pagePermissionFiled,
            );
          },
        },
        ...(tenantType === UserType.供应商
          ? [
              {
                title: '待审核客户',
                value: examineCustomer?.value,
                numColor: '#FAAD14',
                onClick: () => {
                  handleTabNavigation(
                    examineCustomer?.toPage,
                    examineCustomer?.pageParams,
                    examineCustomer?.pagePermissionFiled,
                  );
                },
              },
            ]
          : []),
      ];
    }
  }, [
    type,
    examine?.value,
    examine?.toPage,
    examine?.pageParams,
    examine?.pagePermissionFiled,
    sendOutGoods?.value,
    sendOutGoods?.toPage,
    sendOutGoods?.pageParams,
    sendOutGoods?.pagePermissionFiled,
    orderList,
    title,
    timeout?.value,
    timeout?.toPage,
    timeout?.pageParams,
    timeout?.pagePermissionFiled,
    abnormal?.value,
    abnormal?.toPage,
    abnormal?.pageParams,
    abnormal?.pagePermissionFiled,
    handleTabNavigation,
    examineSupplier?.value,
    examineSupplier?.toPage,
    examineSupplier?.pageParams,
    examineSupplier?.pagePermissionFiled,
    tenantType,
    examineCustomer?.value,
    examineCustomer?.toPage,
    examineCustomer?.pageParams,
    examineCustomer?.pagePermissionFiled,
  ]);

  const alignText = useMemo(() => {
    return title === '客户待办' || title === '供应商待办' ? 'center' : 'start';
  }, [title]);

  return (
    <Col span={span} style={{ height: '33.33%' }}>
      <div className="py-xs pl-xs">
        <Flex gap={4} align="center">
          <IconFont type={iconName} className="text-lg" />
          <Typography.Text className="text-base">{title}</Typography.Text>
          <Condition visible={!!tips}>
            <SysTooltip
              title={tips}
              placement="top"
              overlayInnerStyle={{ padding: '6px 12px' }}
            />
          </Condition>
        </Flex>

        <Flex className="OrderModuleWrap mt-xs" gap={12} align="center">
          {dataList.map((val: DataListItem, key: number) => {
            const clickable = typeof val.onClick === 'function';

            return (
              <Flex
                key={key}
                align={alignText}
                vertical
                className={`flex-1 rounded-sm border-b-[2px] border-solid border-b-fill-quaternary bg-[#F5FBFF] p-sm hover:border-b-primary-border ${clickable ? 'cursor-pointer' : ''}`}
                onClick={val.onClick}
              >
                <Typography.Text
                  className="text-[20px]"
                  style={{ color: val?.numColor }}
                >
                  {val.value}
                </Typography.Text>
                <Flex align="center">
                  <Typography.Text className="text-[12px]" type="secondary">
                    {val.title}
                  </Typography.Text>
                  <Condition visible={!!val.tips}>
                    <SysTooltip
                      title={val.tips}
                      placement="top"
                      className="text-text-tertiary"
                    />
                  </Condition>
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

const FirstTodayRealTimeData = () => {
  const menuList = useGlobalMenuList();
  const { tenantType } = useUserInfo() || {};
  const { data: dataEnum } = useQuery(omsAfterSalesBillOrderEnumQuery());
  const [pagePermission, setPagePermission] = useSetState<PagePermission>({
    orderManagement: false,
    afterSaleOrderManagement: false,
    qimenLog: false,
    distributorMgmt: false,
    supplierMgmt: false,
  });

  useEffect(() => {
    setPagePermission({
      orderManagement: findPagePath(menuList, '/orderManagement'),
      afterSaleOrderManagement: findPagePath(
        menuList,
        '/afterSaleOrderManagement',
      ),
      distributorMgmt: findPagePath(menuList, '/distributorMgmt'),
      supplierMgmt: findPagePath(menuList, '/supplierMgmt'),
      qimenLog: findPagePath(menuList, '/qimenLog'),
    });
  }, [menuList, setPagePermission]);

  const [orderAgency, setOrderAgency] = useState<OrderAgencyItem[]>([
    {
      orderType: OrderTypeEnum.订单待办,
      tips: <div>统计【订单处理】中对应状态下的所有订单数据</div>,

      data: {
        examine: {
          value: 0,
          pagePermissionFiled: 'orderManagement',
          toPage: routerMap.orderManagement.route,
          pageParams: {
            orderStatusList: [OrderStatus['WaitAudit']],
          },
        },
        sendOutGoods: {
          value: 0,
          pagePermissionFiled: 'orderManagement',
          toPage: routerMap.orderManagement.route,
          pageParams: {
            orderStatusList: [
              OrderStatus['WaitAudit'],
              OrderStatus['Exception'],
              OrderStatus['Delivering'],
            ],
          },
        },
        sendFailedGoods: {
          value: 0,
          pagePermissionFiled: 'orderManagement',
          toPage: routerMap.orderManagement.route,
          pageParams: {
            timeType: OrderManagementTimeType.创建时间,
            [OrderManagementTimeType.创建时间]: [
              dayjs().subtract(13, 'days').startOf('day'),
              dayjs(),
            ],
            [`${OrderManagementTimeType.创建时间}Start`]: formatDateAndTime(
              dayjs().subtract(13, 'days').startOf('day'),
            ),
            [`${OrderManagementTimeType.创建时间}End`]:
              formatDateAndTime(dayjs()),
            platformDeliveryStatusList: [
              platformDeliveryStatusOptions?.find(
                (val) => val.key === '同步发货失败',
              )?.value,
            ],
          },
          levelTwoTips: <div>近14天同步发货失败的订单数据</div>,
        },
        qimenFailed: {
          value: 0,
          pagePermissionFiled: 'qimenLog',
          toPage: routerMap.qimenLog.route,
          pageParams: {
            createTime: [dayjs().subtract(6, 'days').startOf('day'), dayjs()],
            gmtCreateStart: dayjs()
              .subtract(6, 'days')
              .startOf('day')
              .format('YYYY-MM-DD HH:mm:ss'),
            gmtCreateEnd: dayjs().format('YYYY-MM-DD HH:mm:ss'),
            invokeResult: InvokeResultEnum.失败,
          },
          levelTwoTips: <div>近7天奇门处理失败的所有数据</div>,
        },
        approachingTimeout: {
          value: 0,
          pagePermissionFiled: 'orderManagement',
          toPage: routerMap.orderManagement.route,
          pageParams: {
            leftProcessQueryType: TimeoutPeriodOptions['6小时'],
            orderStatusList: [
              OrderStatus['WaitAudit'],
              OrderStatus['Exception'],
              OrderStatus['Delivering'],
            ],
          },
          levelTwoTips: <div>剩余发货时间少于6小时的订单</div>,
        },
        timeout: {
          value: 0,
          pagePermissionFiled: 'orderManagement',
          toPage: routerMap.orderManagement.route,
          pageParams: {
            leftProcessQueryType: 1,
            orderStatusList: [
              OrderStatus['WaitAudit'],
              OrderStatus['Exception'],
              OrderStatus['Delivering'],
            ],
          },
        },
        abnormal: {
          value: 0,
          pagePermissionFiled: 'orderManagement',
          toPage: routerMap.orderManagement.route,

          pageParams: {
            orderStatusList: [OrderStatus['Exception']],
          },
        },
      },
    },
  ]);

  const [afterSalesAgency, setAfterSalesAgency] = useState<
    AfterSalesAgencyItem[]
  >([
    {
      orderType: OrderTypeEnum.售后待办,
      tips: <div>统计【售后处理】中对应状态下的所有订单数据</div>,

      data: {
        examine: {
          value: 0,
          pagePermissionFiled: 'afterSaleOrderManagement',
          toPage: routerMap.afterSaleOrderList.route,
          pageParams: {
            afterSaleStatusList: ['1'],
          },
        },
        sendOutGoods: {
          value: 0,
          pagePermissionFiled: 'afterSaleOrderManagement',
          toPage: routerMap.afterSaleOrderList.route,
          pageParams: {
            returnStatusList: ['2'],
            afterSaleStatusList: ['1', '2'],
          },
        },
        timeout: {
          value: 0,
          pagePermissionFiled: 'afterSaleOrderManagement',
          toPage: routerMap.afterSaleOrderList.route,
          pageParams: {
            leftProcessQueryType: 1,
            mallAfterSaleStatusList: ['1', '3', '4'],
          },
        },
        abnormal: {
          value: 0,
          pagePermissionFiled: 'afterSaleOrderManagement',
          toPage: routerMap.afterSaleOrderList.route,
          pageParams: {
            refundExceptionIdList: [],
            afterSaleStatusList: [
              AfterSaleStatusType.待审核,
              AfterSaleStatusType.已审核,
            ],
          },
        },
      },
    },
  ]);

  const [customersAndSuppliers, setCustomersAndSuppliers] = useState<
    CustomersAndSuppliersItem[]
  >([
    {
      orderType: OrderTypeEnum.合作待办,
      data: {
        examineSupplier: {
          value: 0,
          pagePermissionFiled: 'supplierMgmt',
          toPage: routerMap.supplierMgmt.route,

          pageParams: {
            cooperateStatusList: [CooperativeStatusEnum.待审核],
          },
        },
        examineCustomer: {
          value: 0,
          pagePermissionFiled: 'distributorMgmt',

          toPage: routerMap.distributorMgmt.route,
          pageParams: {
            cooperateStatusList: [CooperativeStatusEnum.待审核],
          },
        },
      },
    },
  ]);

  const {
    data: orderAgencyData,
    reload: orderAgencyDataReload,
    isLoading: orderAgencyDataLoading,
  } = useQuery(erpHomePageOrderAgency(), { noCache: true });

  const {
    data: afterSalesAgencyData,
    reload: afterSalesAgencyDataReload,
    isLoading: afterSalesAgencyDataLoading,
  } = useQuery(erpHomePageAfterSalesAgency(), { noCache: true });

  const {
    data: representativeData,
    reload: representativeDataReload,
    isLoading: representativeDataLoading,
  } = useQuery(erpHomePageCustomerCooperationData());

  const updateTime = () => {
    orderAgencyDataReload();
    afterSalesAgencyDataReload();
    representativeDataReload();
    message.success('数据已更新');
  };

  useEffect(() => {
    if (!isEmpty(orderAgencyData)) {
      const {
        exception,
        notDelivery,
        pendingApprove,
        timeoutDelivery,
        deliveryFailed,
        qimenInvokeFailed,
        nearTimeoutDelivery,
      } = orderAgencyData;
      const arrData = orderAgency?.reduce((pre: OrderAgencyItem[], cur) => {
        pre.push({
          ...cur,
          data: {
            examine: {
              ...cur.data.examine,
              value: pendingApprove,
            },
            sendOutGoods: {
              ...cur.data.sendOutGoods,
              value: notDelivery,
            },
            sendFailedGoods: {
              ...cur.data.sendFailedGoods,
              value: deliveryFailed,
              pageParams: {
                ...cur.data.sendFailedGoods.pageParams,
                [OrderManagementTimeType.创建时间]: [
                  dayjs().subtract(13, 'days').startOf('day'),
                  dayjs(),
                ],
                [`${OrderManagementTimeType.创建时间}Start`]: formatDateAndTime(
                  dayjs().subtract(13, 'days').startOf('day'),
                ),
                [`${OrderManagementTimeType.创建时间}End`]: formatDateAndTime(
                  orderAgencyData?.summaryDate,
                ),
              },
            },
            qimenFailed: {
              ...cur.data.qimenFailed,
              value: qimenInvokeFailed,
              pageParams: {
                ...cur.data.qimenFailed.pageParams,
                createTime: [
                  dayjs(orderAgencyData?.summaryDate)
                    .subtract(6, 'days')
                    .startOf('day'),
                  dayjs(),
                ],
                gmtCreateStart: dayjs(orderAgencyData?.summaryDate)
                  .subtract(6, 'days')
                  .startOf('day')
                  .format('YYYY-MM-DD HH:mm:ss'),
                gmtCreateEnd: dayjs(orderAgencyData?.summaryDate).format(
                  'YYYY-MM-DD HH:mm:ss',
                ),
              },
            },
            approachingTimeout: {
              ...cur.data.approachingTimeout,
              value: nearTimeoutDelivery,
            },
            timeout: {
              ...cur.data.timeout,
              value: timeoutDelivery,
            },
            abnormal: {
              ...cur.data.abnormal,
              value: exception,
            },
          },
        });
        return pre;
      }, []);
      setOrderAgency(arrData);
    }

    if (dataEnum?.refundExceptionEnum && !isEmpty(afterSalesAgencyData)) {
      const { exception, pendingDelivery, pendingApprove, afterSaleTimeout } =
        afterSalesAgencyData;
      const arrData = afterSalesAgency?.reduce(
        (pre: AfterSalesAgencyItem[], cur) => {
          pre.push({
            ...cur,
            data: {
              examine: {
                ...cur.data.examine,
                value: pendingApprove,
              },
              sendOutGoods: {
                ...cur.data.sendOutGoods,
                value: pendingDelivery,
              },
              timeout: {
                ...cur.data.timeout,
                value: afterSaleTimeout,
              },
              abnormal: {
                ...cur.data.abnormal,
                pageParams: {
                  ...cur?.data.abnormal?.pageParams,
                  refundExceptionIdList: dataEnum?.refundExceptionEnum?.map(
                    (val) => val.value,
                  ),
                },
                value: exception,
              },
            },
          });
          return pre;
        },
        [],
      );
      setAfterSalesAgency(arrData);
    }

    if (!isEmpty(representativeData)) {
      const { distributionPending, merchantPending } = representativeData;
      const arrData = customersAndSuppliers?.reduce(
        (pre: CustomersAndSuppliersItem[], cur) => {
          pre.push({
            ...cur,
            data: {
              examineSupplier: {
                ...cur.data.examineSupplier,
                value: merchantPending,
              },
              examineCustomer: {
                ...cur.data.examineCustomer,
                value: distributionPending,
              },
            },
          });
          return pre;
        },
        [],
      );

      setCustomersAndSuppliers(arrData);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orderAgencyData, representativeData, afterSalesAgencyData]);

  return (
    <>
      <div className="TodayRealTimeDataWrap relative min-h-[320px]">
        <div className="absolute left-[50%] top-[50%] z-[950] translate-x-[-50%] translate-y-[-50%]">
          <Spin
            spinning={
              !!(
                orderAgencyDataLoading &&
                afterSalesAgencyDataLoading &&
                representativeDataLoading
              )
            }
          >
            {' '}
          </Spin>
        </div>
        <Flex gap={2} align="center">
          <Typography.Title level={4}>待办事项</Typography.Title>
          <Flex gap={12} align="center">
            <SysTooltip
              title={<div>统计截止到当前所有还未处理的业务数据</div>}
              placement="top"
              overlayInnerStyle={{ padding: '6px 12px' }}
            />
            <Typography.Text
              className="cursor-pointer"
              type="secondary"
              onClick={updateTime}
            >
              <ReloadOutlined />
              &nbsp;&nbsp;更新至{orderAgencyData?.summaryDate}
            </Typography.Text>
          </Flex>
        </Flex>

        <Row className="bigCardWrap mt-[12px]" gutter={[8, 8]}>
          {orderAgency?.map((val, index) => {
            return (
              <OrderCard
                data={val.data}
                type="orderAgency"
                key={index}
                tips={val.tips}
                span={24}
                pagePermission={pagePermission}
                title={OrderTypeEnum[val.orderType]}
                iconName={orderTypeIconEnum[val.orderType]}
              />
            );
          })}

          {afterSalesAgency?.map((val, index) => {
            return (
              <OrderCard
                data={val.data}
                type="afterSalesAgency"
                key={index}
                tips={val.tips}
                pagePermission={pagePermission}
                title={OrderTypeEnum[val.orderType]}
                iconName={orderTypeIconEnum[val.orderType]}
              />
            );
          })}
          {customersAndSuppliers?.map((val, index) => {
            return (
              <OrderCard
                data={val.data}
                key={index}
                tips={val.tips}
                span={tenantType === UserType.客户 ? 3 : 6}
                pagePermission={pagePermission}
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

export default FirstTodayRealTimeData;
