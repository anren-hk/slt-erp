import {
  Flowchart,
  OperationGuideLayout,
  type FlowchartNodeProps,
} from '@/components/biz';
import { OperationGuideUseAdvise } from '@/components/biz';
import { OperationGuideType } from '@slt/utils';
import { routerMap } from '@/router/routerMap';

import { Flex, Typography } from '@slt/base-ui';

import { useMemo } from 'react';

import { useOpenTabWithLog } from '@/hooks/useOpenTabWithLog';

const backgroundInfo = {
  url: 'https://staticcdn.shuliantong.cn/app/upload/forever/prod/basic/default/30021/30021_1946_928_e69efe5a9b64-4a9b-89c3-2c100eadaa6e.png',
  backgroundImgUrl:
    'https://staticcdn.shuliantong.cn/app/upload/forever/prod/basic/default/30021/30021_2196_1160_b55ebe9304b3-49a4-ad12-44dff971e0bb.png',
  w: 957,
  h: 463,
};

const InventoryOperationGuide = () => {
  const { createNavigateWithLog } = useOpenTabWithLog();

  const config: FlowchartNodeProps[] = useMemo(
    () => [
      {
        x: 41,
        y: 232,
        type: 'link',
        text: '期初库存',
        customNavigate: createNavigateWithLog(
          routerMap.initialInventory.route,
          routerMap.initialInventory.name,
        ),
      },
      {
        x: 196,
        y: 201,
        type: 'link',
        text: '采购入库单',
        customNavigate: createNavigateWithLog(
          routerMap.inWarehouseManagement.route,
          routerMap.inWarehouseManagement.name,
        ),
      },
      {
        x: 328,
        y: 201,
        type: 'link',
        text: '调拨入库单',
        customNavigate: createNavigateWithLog(
          routerMap.inventoryAllotIn.route,
          routerMap.inventoryAllotIn.name,
        ),
      },
      {
        x: 196,
        y: 250,
        type: 'link',
        text: '其他入库单',
        customNavigate: createNavigateWithLog(
          routerMap.otherInWarehouse.route,
          routerMap.otherInWarehouse.name,
        ),
      },
      {
        x: 332,
        y: 250,
        type: 'link',
        text: '报溢单',
        customNavigate: createNavigateWithLog(
          routerMap.inventoryReportOverFlow.route,
          routerMap.inventoryReportOverFlow.name,
        ),
      },
      {
        x: 196,
        y: 298,
        type: 'link',
        text: '销售退货单',
        customNavigate: createNavigateWithLog(
          routerMap.salesReturnedList.route,
          routerMap.salesReturnedList.name,
        ),
      },
      {
        x: 531,
        y: 52,
        type: 'link',
        text: '库存数量',
        customNavigate: createNavigateWithLog(
          routerMap.inventoryQuery.route,
          routerMap.inventoryQuery.name,
        ),
      },
      {
        x: 716,
        y: 202,
        type: 'link',
        text: '调拨出库单',
        customNavigate: createNavigateWithLog(
          routerMap.inventoryAllotOut.route,
          routerMap.inventoryAllotOut.name,
        ),
      },
      {
        x: 847,
        y: 202,
        type: 'link',
        text: '采购退货单',
        customNavigate: createNavigateWithLog(
          routerMap.procurementReturnMgmt.route,
          routerMap.procurementReturnMgmt.name,
        ),
      },
      {
        x: 716,
        y: 250,
        type: 'link',
        text: '报损单',
        customNavigate: createNavigateWithLog(
          routerMap.inventoryReportLoss.route,
          routerMap.inventoryReportLoss.name,
        ),
      },
      {
        x: 847,
        y: 250,
        type: 'link',
        text: '其他出库单',
        customNavigate: createNavigateWithLog(
          routerMap.otherOutWarehouse.route,
          routerMap.otherOutWarehouse.name,
        ),
      },
      {
        x: 716,
        y: 298,
        type: 'link',
        text: '销售出库单',
        customNavigate: createNavigateWithLog(
          routerMap.outWarehouseManagement.route,
          routerMap.outWarehouseManagement.name,
        ),
      },
      {
        x: 531,
        y: 247,
        type: 'link',
        text: '库存盘点',
        customNavigate: createNavigateWithLog(
          routerMap.inventoryCheck.route,
          routerMap.inventoryCheck.name,
        ),
      },
      {
        x: 528,
        y: 294,
        type: 'link',
        text: '成本调价单',
        customNavigate: createNavigateWithLog(
          routerMap.inventoryGoodsPriceAdjustment.route,
          routerMap.inventoryGoodsPriceAdjustment.name,
        ),
      },
      {
        x: 528,
        y: 401,
        type: 'link',
        text: '成本核算',
        customNavigate: createNavigateWithLog(
          routerMap.manualRecalculateCost.route,
          routerMap.manualRecalculateCost.name,
        ),
      },
      {
        x: 661,
        y: 49,
        type: 'link',
        text: '同步库存',
        customNavigate: createNavigateWithLog(
          routerMap.inventorySync.route,
          routerMap.inventorySync.name,
        ),
      },
      {
        x: 865,
        y: 27,
        type: 'node',
        render: () => <span>平台店铺</span>,
      },
      {
        x: 865,
        y: 75,
        type: 'node',
        render: () => <span>书链通分销商</span>,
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
                库存全流程
              </Typography.Text>
            ),
            content: (
              <Flex vertical gap={8} className="mx-auto max-w-[1330px]">
                <Flowchart
                  w={backgroundInfo.w}
                  h={backgroundInfo.h}
                  baseImage={backgroundInfo.url}
                  nodes={config}
                />
              </Flex>
            ),
          },
          {
            title: '使用建议',
            content: (
              <OperationGuideUseAdvise>
                <Flex vertical gap={8}>
                  <Typography.Text>
                    1、云仓仓库无法在系统做盘点单,需云仓盘点后推送盘点单到系统中。
                  </Typography.Text>
                  <Typography.Text>
                    2、同步库存到店铺或分销商时,可通过
                    <Typography.Link
                      onClick={createNavigateWithLog(
                        routerMap.inventorySyncRules.route,
                        routerMap.inventorySyncRules.name,
                      )}
                    >
                      库存同步策略
                    </Typography.Link>
                    设置不同的同步规则。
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
              backgroundImageUrl:
                'https://staticcdn.shuliantong.cn/app/upload/forever/prod/basic/default/30021/30021_506_144_4b7a6fe6be71-4c3f-b33e-59d5a817e4f9.png',
            },
            groups: [
              {
                title: '库存单据',
                icon: 'icon-kuncun',
                items: [
                  {
                    title: '库存盘点',
                    href: OperationGuideType['库存盘点'],
                  },
                  {
                    title: '报损单',
                    href: OperationGuideType['报损单'],
                  },
                  {
                    title: '报溢单',
                    href: OperationGuideType['报溢单'],
                  },
                  {
                    title: '其他出库单',
                    href: OperationGuideType['其他出库单'],
                  },
                  {
                    title: '其他入库单',
                    href: OperationGuideType['其他入库单'],
                  },
                  {
                    title: '调拨出库单',
                    href: OperationGuideType['调拨出库单'],
                  },
                  {
                    title: '调拨入库单',
                    href: OperationGuideType['调拨入库单'],
                  },
                  {
                    title: '库存调价单',
                    href: OperationGuideType['库存调价单'],
                  },
                ],
              },
              {
                title: '库存查询',
                icon: 'icon-chaxun',
                items: [
                  {
                    title: '库存查询',
                    href: OperationGuideType['库存查询'],
                  },
                  {
                    title: '分仓库存查询',
                    href: OperationGuideType['分仓库存查询'],
                  },
                ],
              },
              {
                title: '库存同步',
                icon: 'icon-tongbu',
                items: [
                  {
                    title: '库存同步',
                    href: OperationGuideType['库存同步'],
                  },
                  {
                    title: '库存同步规则',
                    href: OperationGuideType['库存同步规则'],
                  },
                ],
              },
            ],
          },
          {
            title: {
              backgroundImageUrl:
                'https://staticcdn.shuliantong.cn/app/upload/forever/prod/basic/default/30021/30021_506_144_3e377968a496-4040-9354-0c2eaec5b63a.png',
            },
            groups: [
              {
                title: '库存查询',
                icon: 'icon-chaxun',
                items: [
                  {
                    title: '库存查询常见问题',
                    href: OperationGuideType['库存查询常见问题'],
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

export default InventoryOperationGuide;
