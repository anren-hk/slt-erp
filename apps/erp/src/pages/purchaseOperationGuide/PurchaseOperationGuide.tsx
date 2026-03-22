import {
  Flowchart,
  OperationGuideLayout,
  type FlowchartNodeProps,
} from '@/components/biz';
import { OperationGuideUseAdvise } from '@/components/biz';

import { Flex, Typography } from '@slt/base-ui';
import { OperationGuideImageUrl, OperationGuideType } from '@slt/utils';
import { routerMap } from '@/router/routerMap';
import { useOpenTabWithLog } from '@/hooks/useOpenTabWithLog';
import { useMemo } from 'react';

const backgroundInfo = {
  url: 'https://staticcdn.shuliantong.cn/app/upload/forever/prod/basic/default/30021/30021_1658_526_fdb25bf0d814-4a57-b8c7-a4da59930468.png',
  backgroundImgUrl:
    'https://staticcdn.shuliantong.cn/app/upload/forever/prod/basic/default/30021/30021_2196_1160_b55ebe9304b3-49a4-ad12-44dff971e0bb.png',
  w: 821,
  h: 263,
};

const PurchaseOperationGuide = () => {
  const { createNavigateWithLog } = useOpenTabWithLog();

  const config: FlowchartNodeProps[] = useMemo(
    () => [
      {
        x: 166,
        y: 23,
        type: 'node',
        render: () => (
          <Typography.Text className="text-[10px]">
            支持分批入库
          </Typography.Text>
        ),
      },
      {
        x: 47,
        y: 22,
        type: 'link',
        text: '采购订单',
        customNavigate: createNavigateWithLog(
          routerMap.purchaseOrder.route,
          routerMap.purchaseOrder.name,
        ),
      },
      {
        x: 336,
        y: 22,
        type: 'link',
        text: '采购入库单',
        customNavigate: createNavigateWithLog(
          routerMap.inWarehouseManagement.route,
          routerMap.inWarehouseManagement.name,
        ),
      },
      {
        x: 336,
        y: 102,
        type: 'link',
        text: '采购退货单',
        customNavigate: createNavigateWithLog(
          routerMap.procurementReturnMgmt.route,
          routerMap.procurementReturnMgmt.name,
        ),
      },
      {
        x: 566,
        y: 25,
        type: 'link',
        text: '库存查询',
        customNavigate: createNavigateWithLog(
          routerMap.inventoryQuery.route,
          routerMap.inventoryQuery.name,
        ),
      },
      {
        x: 566,
        y: 130,
        type: 'link',
        text: '供应商应付',
        customNavigate: createNavigateWithLog(
          routerMap.payableSummary.route,
          routerMap.payableSummary.name,
        ),
      },
      {
        x: 742,
        y: 128,
        type: 'link',
        text: '供应商对账',
        customNavigate: createNavigateWithLog(
          routerMap.providerReconciliation.route,
          routerMap.providerReconciliation.name,
        ),
      },
      {
        x: 277,
        y: 223,
        type: 'link',
        text: '采购明细统计',
        customNavigate: createNavigateWithLog(
          routerMap.purchaseDetailStatistics.route,
          routerMap.purchaseDetailStatistics.name,
        ),
      },
      {
        x: 396,
        y: 223,
        type: 'link',
        text: '采购汇总统计',
        customNavigate: createNavigateWithLog(
          routerMap.purchaseCollectStatistics.route,
          routerMap.purchaseCollectStatistics.name,
        ),
      },
    ],
    [createNavigateWithLog],
  );

  return (
    <OperationGuideLayout
      leftSidebar={{
        sections: [
          {
            backgroundImage: backgroundInfo.backgroundImgUrl,
            title: (
              <Typography.Text className="text-lg font-strong">
                采购全流程
              </Typography.Text>
            ),
            content: (
              <Flex
                vertical
                gap={8}
                className="mx-auto w-full max-w-[1300px] px-[30px] py-[60px]"
              >
                <Flowchart
                  w={backgroundInfo.w}
                  h={backgroundInfo.h}
                  baseImage={backgroundInfo.url}
                  nodes={config}
                />
              </Flex>
            ),
          },
          // 建议统一使用组件
          {
            title: '使用建议',
            content: (
              <OperationGuideUseAdvise>
                <Flex vertical gap={8}>
                  <Typography.Text>
                    1、商品在不同供应商有不同采购价时,可通过
                    <Typography.Link
                      onClick={createNavigateWithLog(
                        routerMap.supplierCostPrice.route,
                        routerMap.supplierCostPrice.name,
                      )}
                    >
                      供应商价格本
                    </Typography.Link>
                    进行设置。
                  </Typography.Text>
                  <Typography.Text>
                    2、采购的默认价格可通过
                    <Typography.Link
                      onClick={createNavigateWithLog(
                        routerMap.priorityOfPriceValue.route,
                        routerMap.priorityOfPriceValue.name,
                      )}
                    >
                      采购价格取值优先级
                    </Typography.Link>
                    进行调整,目前支持从供应商价格本、定价、供应商上次采购价、仓库库存成本、商品固定成本价中取值。
                  </Typography.Text>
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
                title: '采购',
                icon: 'icon-kuncun',
                items: [
                  {
                    title: '采购订单',
                    href: OperationGuideType['采购订单'],
                  },
                  {
                    title: '采购入库单',
                    href: OperationGuideType['采购入库单'],
                  },
                  {
                    title: '采购退货单',
                    href: OperationGuideType['采购退货单'],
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

export default PurchaseOperationGuide;
