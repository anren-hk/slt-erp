import {
  Flowchart,
  OperationGuideLayout,
  type FlowchartNodeProps,
} from '@/components/biz';
import { OperationGuideUseAdvise } from '@/components/biz';
import { OperationGuideImageUrl, OperationGuideType } from '@slt/utils';
import { routerMap } from '@/router/routerMap';
import { Flex, Typography, Alert } from '@slt/base-ui';
import { useOpenTabWithLog } from '@/hooks/useOpenTabWithLog';
import { useMemo, useState } from 'react';
import { FlowBackground } from './FlowBackground';
import { DistributionPriceTabKey } from '../distributionPrice/constant';

const backgroundInfo = {
  url: 'https://staticcdn.shuliantong.cn/app/upload/forever/prod/basic/default/30021/30021_2110_742_0d4a7cb7347e-4902-8869-2d3c9e4d4451.png',
  w: 1054,
  h: 369,
  backgroundImgUrl:
    'https://staticcdn.shuliantong.cn/app/upload/forever/prod/basic/default/30021/30021_2196_1160_b55ebe9304b3-49a4-ad12-44dff971e0bb.png',
};

const GoodsOperationGuide = () => {
  const { createNavigateWithLog } = useOpenTabWithLog();

  const [activeKey, setActiveKey] = useState<
    'book' | 'goods' | 'stock' | 'business'
  >('book');

  const config: FlowchartNodeProps[] = useMemo(
    () => [
      {
        x: 2,
        y: 0,
        type: 'node',
        render: () => (
          <FlowBackground
            value="标品库"
            active={activeKey === 'book'}
            onClick={() => setActiveKey('book')}
          />
        ),
      },
      {
        x: 270,
        y: 0,
        type: 'node',
        render: () => (
          <FlowBackground
            value="商品库"
            active={activeKey === 'goods'}
            onClick={() => setActiveKey('goods')}
          />
        ),
      },
      {
        x: 539,
        y: 0,
        type: 'node',
        render: () => (
          <FlowBackground
            value="商品铺货"
            active={activeKey === 'stock'}
            onClick={() => setActiveKey('stock')}
          />
        ),
      },
      {
        x: 807,
        y: 0,
        type: 'node',
        render: () => (
          <FlowBackground
            value="商品运营"
            active={activeKey === 'business'}
            onClick={() => setActiveKey('business')}
          />
        ),
      },
      {
        x: 69,
        y: 138,
        type: 'link',
        text: '图书标品',
        customNavigate: createNavigateWithLog(
          routerMap.bookInfo.route,
          routerMap.bookInfo.name,
        ),
      },
      {
        x: 318,
        y: 136,
        type: 'link',
        text: '自有商品',
        customNavigate: createNavigateWithLog(
          routerMap.goodsInfo.route,
          routerMap.goodsInfo.name,
        ),
      },
      {
        x: 435,
        y: 136,
        type: 'link',
        text: '分销商品',
        customNavigate: createNavigateWithLog(
          routerMap.distributionGoodsMgmt.route,
          routerMap.distributionGoodsMgmt.name,
        ),
      },
      {
        x: 328,
        y: 239,
        type: 'link',
        text: '自有组合/分销组合',
        customNavigate: createNavigateWithLog(
          routerMap.combinationGoods.route,
          routerMap.combinationGoods.name,
        ),
      },
      {
        x: 640,
        y: 183,
        type: 'link',
        text: '平台铺货资料',
        customNavigate: createNavigateWithLog(
          routerMap.goodsStoreInfo.route,
          routerMap.goodsStoreInfo.name,
        ),
      },

      {
        x: 901,
        y: 141,
        type: 'link',
        text: '店铺商品管理',
        customNavigate: createNavigateWithLog(
          routerMap.storeGoods.route,
          routerMap.storeGoods.name,
        ),
      },

      {
        x: 901,
        y: 188,
        type: 'link',
        text: '商品控价管理',
        customNavigate: createNavigateWithLog(
          routerMap.commodityPriceControlManagement.route,
          routerMap.commodityPriceControlManagement.name,
        ),
      },

      {
        x: 901,
        y: 237,
        type: 'link',
        text: '商品素材管理',
        customNavigate: createNavigateWithLog(
          routerMap.materialPackAdmin.route,
          routerMap.materialPackAdmin.name,
        ),
      },
    ],
    [activeKey, createNavigateWithLog],
  );

  const goodNodeConfig: FlowchartNodeProps[] = useMemo(() => {
    return [
      {
        x: 13,
        y: 12,
        type: 'node',
        render: () => (
          <Typography.Text className="text-base font-strong">
            商品关系图
          </Typography.Text>
        ),
      },
      {
        x: 108,
        y: 56,
        type: 'node',
        render: () => (
          <span className="text-[13px] text-fill-tertiary">平台店铺</span>
        ),
      },
      {
        x: 117,
        y: 314,
        type: 'node',
        render: () => (
          <span className="text-[13px] text-fill-tertiary">商品库</span>
        ),
      },
      {
        x: 43,
        y: 200,
        type: 'node',
        render: () => (
          <Typography.Text className="text-primary">店铺商品</Typography.Text>
        ),
      },

      {
        x: 150,
        y: 200,
        type: 'node',
        render: () => (
          <Typography.Text className="text-primary">
            平台铺货资料
          </Typography.Text>
        ),
      },
      {
        x: 37,
        y: 254,
        type: 'node',
        render: () => (
          <span className="text-[10px] text-text-secondary">规格编码对应</span>
        ),
      },
      {
        x: 179,
        y: 254,
        type: 'node',
        render: () => (
          <span className="text-[10px] text-text-secondary">关联</span>
        ),
      },
      {
        x: 21,
        y: 117,
        type: 'node',
        render: () => (
          <span className="text-[10px] text-text-secondary">上/下架</span>
        ),
      },
      {
        x: 21,
        y: 134,
        type: 'node',
        render: () => (
          <span className="text-[10px] text-text-secondary">库存同步</span>
        ),
      },
      {
        x: 21,
        y: 151,
        type: 'node',
        render: () => (
          <span className="text-[10px] text-text-secondary">批量修改</span>
        ),
      },
      {
        x: 94,
        y: 127,
        type: 'node',
        render: () => (
          <span className="text-[10px] text-text-secondary">自动</span>
        ),
      },
      {
        x: 94,
        y: 144,
        type: 'node',
        render: () => (
          <span className="text-[10px] text-text-secondary">下载</span>
        ),
      },
      {
        x: 166,
        y: 140,
        type: 'node',
        render: () => (
          <span className="text-[10px] text-text-secondary">批量铺货</span>
        ),
      },
    ];
  }, []);

  const goodConfig = {
    url: OperationGuideImageUrl['商品关系图'],
    w: 253,
    h: 357,
  };

  const alertMessage = useMemo(() => {
    switch (activeKey) {
      case 'book':
        return (
          <>
            图书标品说明：
            <br />
            1、书链通图书标准库支持创建自有商品时，通过 ISBN
            或书名查询标品，快速填充商品信息。
            <br />
            2、标品库未查询到的图书，可手动新增标品，经平台审核通过后即可使用。
            <br />
            3、若发现平台标品信息有误，可提交图书标品纠错信息。
            <br />
          </>
        );
      case 'goods':
        return (
          <>
            商品库说明：
            <br />
            1、自有商品：支持向下游分销，也可用于线下采购、线下批销及平台店铺销售。
            <br />
            2、分销商品：从上游供应商选品生成，上游商品信息变更后将实时同步，支持向下游分销及平台店铺销售。
            <br />
            3、自有组合：可自由组合商品信息，支持向下游分销，也可用于线下采购、线下批销及平台店铺销售。
            <br />
            4、分销组合：可任意组合分销商品，仅用于自身平台店铺销售，不允许向下游分销。
          </>
        );
      case 'stock':
        return (
          <>
            商品铺货说明：
            <br />
            1、自有商品 / 自有组合 /
            分销商品若需向下游分销，可同步至平台铺货资料并上架选品市场：已合作分销商可直接选品，未合作分销商可通过商品发起合作申请，助力拓展分销渠道。
            <br />
            2、可针对平台铺货资料设置分销规则，包括供货状态、运费模板、分销控价、分销商可见权限、选品权限及禁售平台。
            <br />
            3、支持维护各电商平台铺货资料，完成后即可将商品铺至对应平台店铺销售
          </>
        );
      case 'business':
        return (
          <>
            商品运营说明：
            <br />
            1、店铺商品管理：维护平台店铺商品与商品库商品的对应关系，系统按商品规格编码自动匹配，平台订单下载后将依据该对应关系确定系统商品。
            <br />
            2、商品控价管理：管控系统内所有带控价的商品自有商品、自有组合商品可自主设置控价；分销商品继承供应商控价，且铺货及订单环节均受控价规则约束。
            <br />
            3、商品素材管理：支持上传商品视频、主图、详情图、版权图等素材并与商品关联，商品关联后，分销商可以直接下载商品关联的素材包
          </>
        );
    }
  }, [activeKey]);

  return (
    <OperationGuideLayout
      leftSidebar={{
        sections: [
          {
            backgroundImage: backgroundInfo.backgroundImgUrl,
            title: (
              <Typography.Text className="text-lg font-strong">
                商品说明
              </Typography.Text>
            ),
            content: (
              <Flex
                vertical
                gap={8}
                className="mx-auto max-w-[1400px] p-[20px]"
              >
                <Flowchart
                  w={backgroundInfo.w}
                  h={backgroundInfo.h}
                  baseImage={backgroundInfo.url}
                  nodes={config}
                />
                <Alert
                  message={alertMessage}
                  className="border-0 bg-[#C4DBFF]"
                />
              </Flex>
            ),
          },
          {
            title: (
              <Typography.Text className="text-lg font-strong">
                使用建议
              </Typography.Text>
            ),
            content: (
              <OperationGuideUseAdvise>
                <Flex vertical gap={8}>
                  <Typography.Text>
                    1、在初始使用系统,可以在商品库中通过导入的方式将现有商品导入系统,如果之前用的有系统,则可以在
                    <Typography.Link
                      onClick={createNavigateWithLog(
                        routerMap.externalSystemConnection.route,
                        routerMap.externalSystemConnection.name,
                      )}
                    >
                      三方系统对接
                    </Typography.Link>
                    中授权后，抓取商品
                  </Typography.Text>

                  <Typography.Text>
                    2、如需将商品给下游分销,可以将商品上架到选品市场和分销商城,分销商可以进入您的分销商城进行选品;
                    另外可以在
                    <Typography.Link
                      onClick={createNavigateWithLog(
                        routerMap.distributionPrice.route,
                        routerMap.distributionPrice.name,
                      )}
                    >
                      分销特殊价
                    </Typography.Link>
                    中给分销商设置特殊价商品
                  </Typography.Text>

                  <Typography.Text>
                    3、分销结算价设置:分销结算价划分为不同级别，其价格优先级:
                    <Typography.Link
                      onClick={createNavigateWithLog(
                        routerMap.promotionStrategy.route,
                        routerMap.promotionStrategy.name,
                      )}
                    >
                      促销规则的打包促销价
                    </Typography.Link>
                    {'>'}
                    <Typography.Link
                      onClick={createNavigateWithLog(
                        routerMap.distributionPrice.route,
                        routerMap.distributionPrice.name,
                      )}
                    >
                      分销特殊价
                    </Typography.Link>
                    {'>'}商品等级价{'>'}
                    <Typography.Link
                      onClick={createNavigateWithLog(
                        routerMap.distributionPrice.route,
                        routerMap.distributionPrice.name,
                        {
                          search: {
                            activeKey:
                              DistributionPriceTabKey.分销等级价 as string,
                          },
                        },
                      )}
                    >
                      分销等级价
                    </Typography.Link>
                    {'>'}基础分销价
                  </Typography.Text>

                  <Typography.Text>
                    4、如需将系统商品库存同步到平台店铺，则需要在
                    <Typography.Link
                      onClick={createNavigateWithLog(
                        routerMap.goodsInfo.route,
                        routerMap.goodsInfo.name,
                      )}
                    >
                      商品信息
                    </Typography.Link>
                    &nbsp;
                    <Typography.Link
                      onClick={createNavigateWithLog(
                        routerMap.combinationGoods.route,
                        routerMap.combinationGoods.name,
                      )}
                    >
                      自有组合
                    </Typography.Link>
                    对商品开启库存同步，店铺管理针对店铺开启自动同步库存、库存同步中在店铺商品上开启自动同步
                  </Typography.Text>
                </Flex>
              </OperationGuideUseAdvise>
            ),
          },
        ],
      }}
      rightSidebar={{
        diagramSections: [
          {
            content: (
              <Flowchart
                w={goodConfig.w}
                h={goodConfig.h}
                baseImage={goodConfig.url}
                nodes={goodNodeConfig}
              />
            ),
          },
        ],
        documentSections: [
          {
            title: {
              backgroundImageUrl: OperationGuideImageUrl['常用操作文档'],
            },
            groups: [
              {
                title: '商品库',
                icon: 'icon-kuncun',
                items: [
                  {
                    title: '商品信息',
                    href: OperationGuideType['商品信息'],
                  },
                  {
                    title: '组合商品',
                    href: OperationGuideType['组合商品'],
                  },
                  {
                    title: '分销商品管理',
                    href: OperationGuideType['分销商品管理'],
                  },
                  {
                    title: '分销结算价设置',
                    href: OperationGuideType['分销结算价设置'],
                  },
                ],
              },
              {
                title: '商品铺货',
                icon: 'icon-shangpinpuhuo',
                items: [
                  {
                    title: '平台铺货资料',
                    href: OperationGuideType['平台铺货资料'],
                  },
                  {
                    title: '自有/分销商品铺货流程',
                    href: OperationGuideType['自有/分销商品铺货流程'],
                  },
                  {
                    title: '铺货设置',
                    href: OperationGuideType['铺货设置'],
                  },
                  {
                    title: '搭建选品中心',
                    href: OperationGuideType['搭建选品中心'],
                  },
                ],
              },
              {
                title: '商品运营',
                icon: 'icon-shangpinyunying1',
                items: [
                  {
                    title: '店铺商品管理',
                    href: OperationGuideType['店铺商品管理'],
                  },
                  {
                    title: '商品控价',
                    href: OperationGuideType['商品控价'],
                  },
                  {
                    title: '商品素材管理',
                    href: OperationGuideType['商品素材管理'],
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

export default GoodsOperationGuide;
