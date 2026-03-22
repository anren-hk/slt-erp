import {
  OperationGuideLayout,
  type FlowchartNodeProps,
  OrderStrategyType,
} from '@/components/biz';
import { OperationGuideUseAdvise } from '@/components/biz';
import { useOpenTabWithLog } from '@/hooks/useOpenTabWithLog';
import { routerMap } from '@/router/routerMap';

import { Flex, Tabs, Typography } from '@slt/base-ui';
import { Flowchart } from '@/components/biz';
import { OperationGuideType, OperationGuideImageUrl } from '@slt/utils';
import { useMemo, useState } from 'react';

const backgroundOrderInfo = {
  url: 'https://staticcdn.shuliantong.cn/app/upload/forever/prod/basic/default/30021/30021_2556_1112_a01da8317422-4ffd-88ce-e99bce32a462.png',
  backgroundImgUrl:
    'https://staticcdn.shuliantong.cn/app/upload/forever/prod/basic/default/30021/30021_2196_1160_b55ebe9304b3-49a4-ad12-44dff971e0bb.png',
  w: 1270,
  h: 548,
};

const backgroundAfterSaleInfo = {
  url: 'https://staticcdn.shuliantong.cn/app/upload/forever/prod/basic/default/30021/30021_2000_1038_475fd9ffcf38-4499-b1bd-93a13ad5a238.png',
  backgroundImgUrl:
    'https://staticcdn.shuliantong.cn/app/upload/forever/prod/basic/default/30021/30021_2196_1160_b55ebe9304b3-49a4-ad12-44dff971e0bb.png',
  w: 992,
  h: 519,
};

type TabType = 'order' | 'afterSale';

const OrderOperationGuide = () => {
  const { createNavigateWithLog } = useOpenTabWithLog();
  const [activeTab, setActiveTab] = useState<TabType>('order');

  const orderConfig: FlowchartNodeProps[] = useMemo(
    () => [
      {
        x: 48,
        y: 240,
        type: 'link',
        text: '店铺管理',
        customNavigate: createNavigateWithLog(
          routerMap.shopManagement.route,
          routerMap.shopManagement.name,
        ),
      },
      {
        x: 48,
        y: 262,
        type: 'link',
        text: '店铺商品管理',
        customNavigate: createNavigateWithLog(
          routerMap.storeGoods.route,
          routerMap.storeGoods.name,
        ),
      },
      {
        x: 266,
        y: 281,
        type: 'link',
        text: '原始订单',
        customNavigate: createNavigateWithLog(
          routerMap.originalOrderManagement.route,
          routerMap.originalOrderManagement.name,
        ),
      },
      {
        x: 370,
        y: 307,
        type: 'link',
        text: '预处理策略',
        customNavigate: createNavigateWithLog(
          routerMap.orderStrategy.route,
          routerMap.orderStrategy.name,
          {
            search: {
              activeKey: String(OrderStrategyType['预处理策略']),
            },
          },
        ),
      },
      {
        x: 370,
        y: 327,
        type: 'link',
        text: '赠品策略',
        customNavigate: createNavigateWithLog(
          routerMap.orderStrategy.route,
          routerMap.orderStrategy.name,
          {
            search: {
              activeKey: String(OrderStrategyType['赠品策略']),
            },
          },
        ),
      },
      {
        x: 370,
        y: 347,
        type: 'link',
        text: '智能分仓策略',
        customNavigate: createNavigateWithLog(
          routerMap.orderStrategy.route,
          routerMap.orderStrategy.name,
          {
            search: {
              activeKey: String(OrderStrategyType['智能分仓策略']),
            },
          },
        ),
      },
      {
        x: 370,
        y: 367,
        type: 'link',
        text: '智能快递策略',
        customNavigate: createNavigateWithLog(
          routerMap.orderStrategy.route,
          routerMap.orderStrategy.name,
          {
            search: {
              activeKey: String(OrderStrategyType['智能快递策略']),
            },
          },
        ),
      },
      {
        x: 370,
        y: 387,
        type: 'link',
        text: '智能合并',
        customNavigate: createNavigateWithLog(
          routerMap.orderStrategy.route,
          routerMap.orderStrategy.name,
          {
            search: {
              activeKey: String(OrderStrategyType['合并规则']),
            },
          },
        ),
      },
      {
        x: 524,
        y: 269,
        type: 'link',
        text: '订单处理',
        customNavigate: createNavigateWithLog(
          routerMap.orderManagement.route,
          routerMap.orderManagement.name,
        ),
      },
      {
        x: 652,
        y: 309,
        type: 'link',
        text: '智能审核策略',
        customNavigate: createNavigateWithLog(
          routerMap.orderStrategy.route,
          routerMap.orderStrategy.name,
          {
            search: {
              activeKey: String(OrderStrategyType['智能审核策略']),
            },
          },
        ),
      },
      {
        x: 805,
        y: 140,
        type: 'link',
        text: '云仓控制台',
        customNavigate: createNavigateWithLog(
          routerMap.cloudWarehouseConsole.route,
          routerMap.cloudWarehouseConsole.name,
        ),
      },
      {
        x: 950,
        y: 57,
        type: 'link',
        text: '打单发货',
        customNavigate: createNavigateWithLog(
          routerMap.printShipment.route,
          routerMap.printShipment.name,
        ),
      },
      {
        x: 1206,
        y: 73,
        type: 'link',
        text: '验货',
        customNavigate: createNavigateWithLog(
          routerMap.inspectGoods.route,
          routerMap.inspectGoods.name,
        ),
      },
      {
        x: 950,
        y: 103,
        type: 'link',
        text: '物流公司和电子面单',
        maxWidth: 90,
        customNavigate: createNavigateWithLog(
          routerMap.userLogistics.route,
          routerMap.userLogistics.name,
        ),
      },
      {
        x: 1206,
        y: 215,
        type: 'link',
        text: '称重',
        customNavigate: createNavigateWithLog(
          routerMap.weigh.route,
          routerMap.weigh.name,
        ),
      },
      {
        x: 1196,
        y: 317,
        type: 'link',
        text: '扫描发货',
        customNavigate: createNavigateWithLog(
          routerMap.scanShipment.route,
          routerMap.scanShipment.name,
        ),
      },
      {
        x: 1090,
        y: 512,
        type: 'link',
        text: '生成销售出库单',
        customNavigate: createNavigateWithLog(
          routerMap.outWarehouseManagement.route,
          routerMap.outWarehouseManagement.name,
        ),
      },
      {
        x: 800,
        y: 330,
        type: 'link',
        text: '分销价格设置',
        customNavigate: createNavigateWithLog(
          routerMap.distributionPrice.route,
          routerMap.distributionPrice.name,
        ),
      },
      {
        x: 800,
        y: 350,
        type: 'link',
        text: '促销规则',
        customNavigate: createNavigateWithLog(
          routerMap.promotionStrategy.route,
          routerMap.promotionStrategy.name,
        ),
      },
      {
        x: 800,
        y: 370,
        type: 'link',
        text: '运费收入模版',
        customNavigate: createNavigateWithLog(
          routerMap.fareTemplate.route,
          routerMap.fareTemplate.name,
        ),
      },
    ],
    [createNavigateWithLog],
  );

  const afterSaleConfig: FlowchartNodeProps[] = useMemo(
    () => [
      {
        x: 237,
        y: 240,
        type: 'node',
        render: () => <Typography.Text>原始售后单</Typography.Text>,
      },
      {
        x: 433,
        y: 244,
        type: 'link',
        text: '售后处理',
        customNavigate: createNavigateWithLog(
          routerMap.afterSaleOrderList.route,
          routerMap.afterSaleOrderList.name,
        ),
      },
      {
        x: 433,
        y: 422,
        type: 'link',
        text: '售后自动化',
        customNavigate: createNavigateWithLog(
          routerMap.afterSaleAuto.route,
          routerMap.afterSaleAuto.name,
        ),
      },
      {
        x: 893,
        y: 467,
        type: 'link',
        text: '生成销售退货单',
        customNavigate: createNavigateWithLog(
          routerMap.salesReturnedList.route,
          routerMap.salesReturnedList.name,
        ),
      },
      {
        x: 715,
        y: 99,
        type: 'link',
        text: '售后退件登记',
        customNavigate: createNavigateWithLog(
          routerMap.afterSalesReturn.route,
          routerMap.afterSalesReturn.name,
        ),
      },
    ],
    [createNavigateWithLog],
  );

  const tabItems = useMemo(
    () => [
      {
        key: 'order',
        label: '订单全流程',
        children: (
          <Flex
            vertical
            gap={8}
            className="mx-auto w-full max-w-[1450px] px-[20px] py-[20px]"
          >
            <Flowchart
              w={backgroundOrderInfo.w}
              h={backgroundOrderInfo.h}
              baseImage={backgroundOrderInfo.url}
              nodes={orderConfig}
            />
          </Flex>
        ),
      },
      {
        key: 'afterSale',
        label: '售后全流程',
        children: (
          <Flex
            vertical
            gap={8}
            className="mx-auto w-full max-w-[1400px] px-[20px] py-[20px]"
          >
            <Flowchart
              w={backgroundAfterSaleInfo.w}
              h={backgroundAfterSaleInfo.h}
              baseImage={backgroundAfterSaleInfo.url}
              nodes={afterSaleConfig}
            />
          </Flex>
        ),
      },
    ],
    [orderConfig, afterSaleConfig],
  );

  return (
    <OperationGuideLayout
      leftSidebar={{
        sections: [
          {
            title: '',
            backgroundImage: backgroundOrderInfo.backgroundImgUrl,
            isTabs: true,
            content: (
              <Tabs
                activeKey={activeTab}
                onChange={(key) => setActiveTab(key as TabType)}
                items={tabItems}
                type="line"
              />
            ),
          },
          {
            title: '使用建议',
            content: (
              <OperationGuideUseAdvise>
                <Flex vertical gap={8}>
                  {activeTab === 'order' ? (
                    <>
                      <Typography.Text>
                        1、如果不需要ERP管理库存,可以开启
                        <Typography.Link
                          onClick={createNavigateWithLog(
                            routerMap.systemConfiguration.route,
                            routerMap.systemConfiguration.name,
                            {
                              search: {
                                activeKey: 'inventorySetting',
                              },
                            },
                          )}
                        >
                          允许负库存参数
                        </Typography.Link>
                        ,订单审核时不会校验商品库存
                      </Typography.Text>
                      <Typography.Text>
                        2、如果有多个分销商都通过奇门推单到书链通,可以新建一个仓库并开启
                        <Typography.Link
                          onClick={createNavigateWithLog(
                            routerMap.systemConfiguration.route,
                            routerMap.systemConfiguration.name,
                            {
                              search: {
                                activeKey: 'cloudWarehouseSetting',
                              },
                            },
                          )}
                        >
                          允许一仓多货主
                        </Typography.Link>
                        ,用来接收所有奇门订单
                      </Typography.Text>
                      <Typography.Text>
                        3、如果您需要对某些特殊订单自动打标或转异常,可以使用
                        <Typography.Link
                          onClick={createNavigateWithLog(
                            routerMap.orderStrategy.route,
                            routerMap.orderStrategy.name,
                          )}
                        >
                          预处理策略
                        </Typography.Link>
                      </Typography.Text>
                      <Typography.Text>
                        4、如果您拥有多个仓库,且同时参与发货,可以开启
                        <Typography.Link
                          onClick={createNavigateWithLog(
                            routerMap.systemConfiguration.route,
                            routerMap.systemConfiguration.name,
                            {
                              search: {
                                activeKey: 'orderSetting',
                              },
                            },
                          )}
                        >
                          按库存分仓
                        </Typography.Link>
                        ,订单会自动按照库存情况拆分到有货仓库,无需手工一个个拆分换仓
                      </Typography.Text>
                    </>
                  ) : (
                    <>
                      <Typography.Text>
                        1、售后单确认收货或换货/补发单发货之后可以自动上传备注至平台,请至
                        <Typography.Link
                          onClick={createNavigateWithLog(
                            routerMap.afterSaleOrderList.route,
                            routerMap.afterSaleOrderList.name,
                          )}
                        >
                          售后处理-售后设置
                        </Typography.Link>
                        中开启
                      </Typography.Text>
                      <Typography.Text>
                        2、退货退款售后单确认收货之后,可自动同意退款,请至
                        <Typography.Link
                          onClick={createNavigateWithLog(
                            routerMap.afterSaleAuto.route,
                            routerMap.afterSaleAuto.name,
                          )}
                        >
                          售后自动化
                        </Typography.Link>
                        中创建相应策略
                      </Typography.Text>
                      <Typography.Text>
                        3、平台下载的售后单可批量操作同意买家退款、同意买家退货、同意买家换货、买家已退货,同意退款等操作,提升售后处理效率
                      </Typography.Text>
                      <Typography.Text>
                        4、供应商发货的订单产生售后需要推送给供应商处理,供应商确认收货并审核后会退款给分销商
                      </Typography.Text>
                    </>
                  )}
                </Flex>
              </OperationGuideUseAdvise>
            ),
          },
        ],
      }}
      rightSidebar={{
        documentSections: [
          {
            title: {
              backgroundImageUrl: OperationGuideImageUrl['常用操作文档'],
            },
            groups: [
              {
                title: '订单',
                icon: 'icon-dingdan1',
                items: [
                  { title: '同步订单', href: OperationGuideType['同步订单'] },
                  {
                    title: '未对应商品绑定',
                    href: OperationGuideType['未对应商品绑定'],
                  },
                  { title: '订单审核', href: OperationGuideType['订单审核'] },
                  { title: '转异常', href: OperationGuideType['转异常'] },
                  { title: '合并/拆分', href: OperationGuideType['合并/拆分'] },
                  { title: '换商品', href: OperationGuideType['换商品'] },
                  {
                    title: '电子面单取号(物流单号)',
                    href: OperationGuideType['电子面单取号(物流单号)'],
                  },
                  { title: '手工发货', href: OperationGuideType['手工发货'] },
                ],
              },
              {
                title: '售后单',
                icon: 'icon-shouhoudan',
                items: [
                  {
                    title: '确认收货',
                    href: OperationGuideType['确认收货'],
                  },
                  {
                    title: '售后单审核',
                    href: OperationGuideType['售后单审核'],
                  },
                ],
              },
            ],
          },
          {
            title: {
              backgroundImageUrl: OperationGuideImageUrl['常用问题答疑'],
            },
            groups: [
              {
                title: '订单',
                icon: 'icon-dingdan1',
                items: [
                  {
                    title: '订单同步常见问题',
                    href: OperationGuideType['订单同步常见问题'],
                  },
                  {
                    title: '订单审核常见问题',
                    href: OperationGuideType['订单审核常见问题'],
                  },
                  {
                    title: '订单取号常见问题',
                    href: OperationGuideType['订单取号常见问题'],
                  },
                  {
                    title: '订单发货常见问题',
                    href: OperationGuideType['订单发货常见问题'],
                  },
                ],
              },
              {
                title: '售后单',
                icon: 'icon-shouhoudan',
                items: [
                  {
                    title: '售后单审核常见问题',
                    href: OperationGuideType['售后单审核常见问题'],
                  },
                  {
                    title: '确认收货常见问题',
                    href: OperationGuideType['确认收货常见问题'],
                  },
                ],
              },
            ],
          },
        ],
      }}
    />
  );
};

export default OrderOperationGuide;
