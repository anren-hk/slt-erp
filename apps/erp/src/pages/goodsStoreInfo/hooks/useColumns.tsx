import {
  ControlPriceDetailModal,
  ShippingRulesModal,
  SingleGoodsRelationModal,
} from '@/components/biz';
import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import type { IconListData, TableColumnType } from '@slt/base-ui';
import {
  Badge,
  Flex,
  GoodsImage,
  IconList,
  Image,
  msgError,
  msgInfo,
  msgSuccess,
  Popover,
  SysTooltip,
  TableOperationGroup,
  Tag,
  Tooltip,
  TypographyV2,
  useAuthCheck,
} from '@slt/base-ui';
import {
  GoodsCodeWithTag,
  OperationLogModal,
  TableDeleteConfirm,
} from '@slt/biz-ui';
import { useMutation } from '@slt/net-query';
import {
  basicDistributionBatchRemove,
  basicResourceAssociateDistributionToResConfirm,
  type DistributionPriceExtension,
  type RelatedParsingConfirmParams,
} from '@slt/services';
import type { GoodsCombineType } from '@slt/utils';
import {
  DistributionLevel,
  DistributionTypeEnum,
  PLACEHOLDER,
  ResourceAssociateEnum,
  SystemLogType,
} from '@slt/utils';
import { useCallback, useMemo } from 'react';
import { OfflineGoodsModal } from '../components/OfflineGoodsModal';
import { OnlineGoodsModal } from '../components/OnlineGoodsModal';
import { useGoodsStoreInfoContext } from '../context/PageContext';
import {
  MarketStatusEnum,
  selectionTypeMap,
  visibleRangeMap,
  VisibleTypeEnum,
  visibleTypeMap,
} from '../utils/enum';
import { useMaterialEnums } from './useMaterialEnums';
import { DeliverySettings } from '../components/DeliverySettings';
import { SettingVisibleRules } from '../components/SettingVisibleRules';
import { parseJSON } from '@slt/base-utils';
import { SettingSelectionRules } from '../components/SettingSelectionRules';
import { SettingBanPlatform } from '../components/SettingBanPlatform';
import { SingleGoodsRelatedModal } from '../components/SingleGoodsRelatedModal';
import { usePlatformSort } from '@/hooks/bizHooks';
import {
  SupplierStatusEnum,
  type DetailVO,
  type GoodsStoreInfoListVO,
  type PlatformSelectRuleListVO,
  type PlatformVisibleRuleListVO,
  type ShopInfoListVO,
  type ShopListList,
} from '../type';
import { getGoodsDetailRoute } from '../utils/common';

const renderDistributionPrice = (
  data: DistributionPriceExtension[],
  level: DistributionLevel,
) => {
  const price = data?.find(
    (item) => item.extensionKey === level,
  )?.extensionValue;

  return price;
};

export const useColumns = () => {
  const { openTab } = useOpenTab();

  const { sortList } = usePlatformSort();

  const { sources, status, supplierStatus } = useMaterialEnums();

  const { tableRef, platformRolloutRef } = useGoodsStoreInfoContext();

  const { mutate: mutateBatchDelete } = useMutation(
    basicDistributionBatchRemove,
  );

  const { checkAuth } = useAuthCheck();

  const handleBatchRollout = useCallback(
    (id: string) => {
      platformRolloutRef.current?.begin({
        targetIds: [id],
      });
    },
    [platformRolloutRef],
  );

  const { mutate: mutateConfirmPackage } = useMutation(
    basicResourceAssociateDistributionToResConfirm,
  );

  const handleConfirmPackage = useCallback(
    async (data: RelatedParsingConfirmParams[]) => {
      const { success } = await mutateConfirmPackage(data);

      if (success) {
        tableRef.current?.reload();
        msgSuccess('素材包关联成功');

        return true;
      }

      return false;
    },
    [mutateConfirmPackage, tableRef],
  );
  // 资料列表
  const materialColumns: TableColumnType<GoodsStoreInfoListVO>[] =
    useMemo(() => {
      return [
        {
          title: '主图',
          key: 'mainImageUrl',
          render: (img?: string) => {
            if (!img) {
              return null;
            }

            return <GoodsImage src={img} size="small" />;
          },
        },
        {
          title: '商品编码',
          key: 'code',
          sort: true,
          batchCopy: true,
          render: (text: string, record) => {
            if (!text) {
              return null;
            }

            return (
              <GoodsCodeWithTag
                type="link"
                text={text}
                distributionTagOnly
                distributionType={record.distributionType}
                combineType={record.type}
                textProps={{
                  copyable: true,
                  ellipsis: true,
                  onClick: () => {
                    openTab(routerMap.goodsStoreInfoView.route, {
                      search: {
                        id: record.id,
                      },
                    });
                  },
                }}
              />
            );
          },
        },
        {
          title: '资料名称',
          key: 'name',
          sort: true,
        },
        {
          title: '关联商品',
          key: 'goodsName',
          sort: true,
          render: (text, record) => {
            if (!text) {
              return null;
            }

            const handleClick = () => {
              const { to, search } = getGoodsDetailRoute(
                record.type,
                record.distributionType,
                record.goodsId,
              );
              openTab(to, {
                search,
              });
            };

            return (
              <TypographyV2.Link onClick={handleClick}>
                {text}
              </TypographyV2.Link>
            );
          },
        },
        {
          title: 'ISBN',
          key: 'isbn',
          sort: true,
          batchCopy: true,
          render: (value) =>
            value ? (
              <TypographyV2.Text copyable>{value}</TypographyV2.Text>
            ) : (
              PLACEHOLDER
            ),
        },
        {
          title: '图书名称',
          key: 'booksName',
          sort: true,
        },
        {
          title: '定价',
          key: 'pricingPrice',
          sort: true,
        },
        {
          title: '出版社',
          key: 'publisherName',
          sort: true,
        },
        {
          title: '已铺货店铺',
          key: 'shopInfoList',
          render: (value: ShopInfoListVO[]) => {
            if (!value?.length) {
              return null;
            }

            const shopList: ShopListList[] = [];

            value.forEach((item) => {
              const target = shopList.find(
                (value) => item.platformType === value.platformType,
              );

              if (target) {
                target.shopNames?.push(item.shopName);
              } else {
                shopList.push({
                  platformType: item.platformType,
                  platformLogoUrl: item.platformLogoUrl,
                  shopInfoList: [item.shopName],
                });
              }
            });

            return (
              <Flex gap={12}>
                {shopList?.map((item) => {
                  const content = () => {
                    return (
                      <Flex vertical>
                        {item?.shopInfoList?.map(
                          (name: string, index: number) => {
                            return (
                              <Flex key={index} gap={8} align="center">
                                <Image
                                  src={item.platformLogoUrl}
                                  width={20}
                                  className="flex rounded-full object-cover"
                                  preview={false}
                                />
                                <TypographyV2.Text
                                  title={name}
                                  className="flex-1"
                                >
                                  {name}
                                </TypographyV2.Text>
                              </Flex>
                            );
                          },
                        )}
                      </Flex>
                    );
                  };

                  return (
                    <Popover
                      placement="bottom"
                      content={content()}
                      key={item.platformType}
                    >
                      <Badge
                        count={item?.shopInfoList?.length}
                        style={{
                          padding: '0 2px',
                          fontSize: '10px',
                        }}
                        size="small"
                      >
                        <Image
                          preview={false}
                          src={item.platformLogoUrl}
                          width={16}
                          height={16}
                          className="rounded-full"
                        />
                      </Badge>
                    </Popover>
                  );
                })}
              </Flex>
            );
          },
        },
        {
          title: '库存',
          key: 'stock',
          render: (text?: number) => {
            return text || 0;
          },
        },
        {
          title: '选品市场分类',
          key: 'category',
        },
        {
          title: '分销控价',
          key: 'priceControlFlag',
          titleRender: (title) => {
            return (
              <>
                {title}
                <SysTooltip title="仅支持对自有商品设置控价，分销商品继承供应商的控价信息且不可修改" />
              </>
            );
          },
          render: (value: boolean, record) => {
            if (value) {
              return <ControlPriceDetailModal id={record.goodsId} />;
            }

            return null;
          },
        },
        {
          title: '资料已完善平台',
          key: 'complatedPlatformInfoList',
          render: (
            value: Array<{
              platformName: string;
              platformLogoUrl: string;
              platformType: number;
            }>,
            record,
          ) => {
            const list: IconListData[] =
              value?.map((item, index) => ({
                label: item.platformName,
                src: item.platformLogoUrl,
                key: index,
                onClick: () => {
                  openTab(routerMap.goodsStoreInfoEdit.route, {
                    search: {
                      id: record.id,
                    },
                    tabSearch: {
                      activeType: item.platformType,
                    },
                  });
                },
              })) || [];

            if (list.length) {
              return <IconList borderRadius={16} iconSize={16} list={list} />;
            }

            return (
              <TypographyV2.Link
                onClick={() => {
                  openTab(routerMap.goodsStoreInfoEdit.route, {
                    search: {
                      id: record.id,
                    },
                    tabSearch: {
                      activeType: sortList[0],
                    },
                  });
                }}
              >
                去完善铺货资料
              </TypographyV2.Link>
            );
          },
        },
        {
          title: '关联素材包',
          key: 'resourceId',
          titleRender: (title) => (
            <>
              <>{title}</>
              <SysTooltip title="可以从素材库中关联素材包，当下游分销商选品后，可以下载对应的素材包" />
            </>
          ),
          render: (value: string, record: GoodsStoreInfoListVO) => {
            if (!value) {
              return (
                <Flex>
                  <TypographyV2.Text>未关联，</TypographyV2.Text>
                  <SingleGoodsRelationModal
                    type={ResourceAssociateEnum.平台铺货资料}
                    basicInfo={{
                      id: record.id,
                      name: record.name,
                      code: record.code,
                    }}
                    trigger={
                      <TypographyV2.Link
                        authId={{
                          authId: '2110',
                          authType: 'disabled',
                        }}
                      >
                        去关联
                      </TypographyV2.Link>
                    }
                    onOk={handleConfirmPackage}
                  />
                </Flex>
              );
            }

            return (
              <SingleGoodsRelatedModal
                basicInfo={{
                  id: record.id,
                  name: record.name,
                  code: record.code,
                }}
                packageInfo={{
                  id: value,
                  name: record.resourceName,
                }}
                trigger={
                  <TypographyV2.Link
                    authId={{
                      authId: '2110',
                      authType: 'disabled',
                    }}
                  >
                    已关联
                  </TypographyV2.Link>
                }
              />
            );
          },
        },
        {
          title: '选品市场上架状态',
          key: 'marketStatus',
          width: 120,
          sort: true,
          render: (value: MarketStatusEnum, record) => {
            switch (value) {
              case MarketStatusEnum.Shelves:
                return <Tag color="green">已上架</Tag>;
              case MarketStatusEnum.Offline:
                return <Tag color="red">已下架</Tag>;
              case MarketStatusEnum.ForceOffline:
                return (
                  <Tooltip title={record.marketDownMessage}>
                    <Tag color="red">平台强制下架&gt;</Tag>
                  </Tooltip>
                );
              case MarketStatusEnum.SupplierOffline:
                return <Tag color="red">供应商下架</Tag>;
              default:
                return <Tag color="geekblue">未上架</Tag>;
            }
          },
        },
        {
          title: '禁售平台',
          titleRender: (title) => {
            return (
              <>
                <>{title}</>
                <SysTooltip title="自动同步供应商禁售平台" />
              </>
            );
          },
          key: 'prohibitPlatformInfoList',
          render: (
            value: Array<{
              platformTypeId: string;
              platformName: string;
              platformLogoUrl: string;
            }>,
            record: GoodsStoreInfoListVO,
          ) => {
            const isDistribution =
              record.distributionType === DistributionTypeEnum.Distribution;
            const hasAuth = checkAuth('709');

            if (!value?.length) {
              if (isDistribution) {
                return (
                  <TypographyV2.Link
                    onClick={() => {
                      msgInfo('分销商品继承供应商的禁售平台不支持设置');
                    }}
                  >
                    无限制
                  </TypographyV2.Link>
                );
              }

              return (
                <SettingBanPlatform
                  id={record.id}
                  trigger={<TypographyV2.Link>无限制</TypographyV2.Link>}
                  disabled={!hasAuth}
                />
              );
            }

            return (
              <SettingBanPlatform
                id={record.id}
                value={value.map((item) => item.platformTypeId)}
                trigger={
                  <Flex className="w-full cursor-pointer">
                    <IconList
                      borderRadius={16}
                      iconSize={16}
                      list={value.map((item, index) => ({
                        label: item.platformName,
                        src: item.platformLogoUrl,
                        key: index,
                      }))}
                    />
                  </Flex>
                }
                disabled={!hasAuth || isDistribution}
              />
            );
          },
        },
        {
          title: '可见规则',
          key: 'platformVisibleRuleList',
          width: 120,
          render: (value: PlatformVisibleRuleListVO[], record) => {
            if (!value?.[0]) {
              return null;
            }

            const { type, subType, detail } = value[0];

            const distributionVisibleRuleDetail = parseJSON<DetailVO>(
              detail,
              'object',
            );
            const { distributorInfoList, distributionLevelList } =
              distributionVisibleRuleDetail || {};

            let text: string | undefined;

            if (type === VisibleTypeEnum['AllDistributor']) {
              text = visibleTypeMap.find((item) => item.value === type)?.label;
            } else {
              text = visibleRangeMap.find(
                (item) => item.value === subType,
              )?.label;
            }

            const hasAuth = checkAuth('707');

            if (text) {
              return (
                <SettingVisibleRules
                  trigger={
                    <TypographyV2.Link title={text}>{text}</TypographyV2.Link>
                  }
                  value={{
                    type,
                    subType,
                    distributionVisibleRuleDetail: {
                      distributionLevelList,
                      distributorInfoList: distributorInfoList?.map((item) => ({
                        label: item.distributorName,
                        value: item.id,
                      })),
                    },
                  }}
                  id={record.id}
                  disabled={!hasAuth}
                />
              );
            }

            return null;
          },
        },
        {
          title: '选品规则',
          key: 'platformSelectRuleList',
          width: 120,
          render: (
            value: PlatformSelectRuleListVO[],
            record: GoodsStoreInfoListVO,
          ) => {
            if (!value?.[0]) {
              return null;
            }

            const { type, detail } = value[0];

            const distributionVisibleRuleInfo = parseJSON<DetailVO>(
              detail,
              'object',
            );
            const { distributorInfoList, distributionLevelList } =
              distributionVisibleRuleInfo || {};

            const text = selectionTypeMap.find(
              (item) => item.value === type,
            )?.label;

            const hasAuth = checkAuth('708');

            if (text) {
              return (
                <SettingSelectionRules
                  trigger={
                    <TypographyV2.Link title={text}>{text}</TypographyV2.Link>
                  }
                  value={{
                    type,
                    distributionVisibleRuleDetail: {
                      distributionLevelList,
                      distributorInfoList: distributorInfoList?.map((item) => ({
                        label: item.distributorName,
                        value: item.id,
                      })),
                    },
                  }}
                  id={record.id}
                  disabled={!hasAuth}
                />
              );
            }

            return null;
          },
        },
        {
          title: '所属供应商',
          key: 'supplierName',
          sort: true,
        },
        {
          title: '供应商运费模板',
          key: 'supplierShippingTemplate',
          render: (_, record: GoodsStoreInfoListVO) => {
            const { supplierShippingTemplate, supplierShippingTemplateId } =
              record;

            if (!supplierShippingTemplateId) {
              return null;
            }

            return (
              <ShippingRulesModal
                templateId={supplierShippingTemplateId}
                trigger={
                  <TypographyV2.Link title={supplierShippingTemplate}>
                    {supplierShippingTemplate}
                  </TypographyV2.Link>
                }
              />
            );
          },
        },
        {
          title: '运费收入模板',
          key: 'shippingTemplateName',
          render: (_, record: GoodsStoreInfoListVO) => {
            const { shippingTemplateName, shippingTemplateId } = record;

            if (!shippingTemplateId) {
              return null;
            }

            return (
              <ShippingRulesModal
                templateId={shippingTemplateId}
                trigger={
                  <TypographyV2.Link title={shippingTemplateName}>
                    {shippingTemplateName}
                  </TypographyV2.Link>
                }
              />
            );
          },
        },
        {
          title: '供货状态',
          key: 'supplierStatus',
          sort: true,
          render: (text, record: GoodsStoreInfoListVO) => {
            const supplierConfig = record.supplierConfig;

            const { configScope, distributionInfo, status } =
              supplierConfig ?? {};

            const info = parseJSON<
              { distributionId: string; distributionName: string }[]
            >(distributionInfo, 'array');

            const value = {
              configScope,
              status,
              distributionInfoList: info?.map((item) => ({
                value: item.distributionId,
                label: item.distributionName,
              })),
            };

            if (
              record.distributionType === DistributionTypeEnum.Distribution &&
              record.supplierSupplyStatus === 3
            ) {
              // 【分销商品.供货状态】为停止供货，则不能点击设置供货状态

              return (
                <Tag
                  color={getSupplierStatusTagColor(text)}
                  onClick={() => {
                    msgError('供应商已停止供货，不支持对下游设置供货状态');
                  }}
                >
                  {supplierStatus.find((item) => item.value === text)?.label}
                </Tag>
              );
            }

            const hasAuth = checkAuth('84');

            return (
              <DeliverySettings
                id={record.id}
                value={value}
                trigger={
                  <Tag
                    className="cursor-pointer"
                    color={getSupplierStatusTagColor(text)}
                  >
                    {supplierStatus.find((item) => item.value === text)?.label}
                  </Tag>
                }
                disabled={!hasAuth}
              />
            );
          },
        },
        {
          title: '资料状态',
          key: 'status',
          sort: true,
          render: (text) => {
            return (
              <Tag color={text ? 'red' : 'green'}>
                {status.find((item) => item.value === text)?.label}
              </Tag>
            );
          },
        },
        {
          title: '资料来源',
          key: 'source',
          sort: true,
          render: (text) => {
            return sources.find((item) => item.value === text)?.label;
          },
        },
        {
          title: '创建时间',
          key: 'gmtCreate',
          width: 'time',
          sort: true,
        },
        {
          title: '操作',
          key: 'action',
          fixed: 'right',
          width: 220,
          render: (_, record) => {
            return (
              <TableOperationGroup
                actionColWidth={250}
                operationList={[
                  {
                    label: (
                      <TypographyV2.Link
                        authId="952"
                        onClick={() => handleBatchRollout(record.id)}
                      >
                        铺货
                      </TypographyV2.Link>
                    ),
                    key: 'rollout',
                    show: true,
                    authId: '952',
                  },
                  {
                    label: (
                      <OfflineGoodsModal
                        id={record.id}
                        trigger={
                          <TypographyV2.Link authId="954">
                            下架选品市场
                          </TypographyV2.Link>
                        }
                        tableRef={tableRef}
                      />
                    ),
                    key: 'offline',
                    show: record.marketStatus === MarketStatusEnum.Shelves,
                    authId: '954',
                  },
                  {
                    label: (
                      <OnlineGoodsModal
                        id={record.id}
                        trigger={
                          <TypographyV2.Link authId="953">
                            上架选品市场
                          </TypographyV2.Link>
                        }
                        tableRef={tableRef}
                      />
                    ),
                    key: 'online',
                    show: record.marketStatus !== MarketStatusEnum.Shelves,
                    authId: '953',
                  },
                  {
                    label: (
                      <TypographyV2.Link
                        authId="77"
                        onClick={() => {
                          openTab(routerMap.goodsStoreInfoEdit.route, {
                            search: {
                              id: record.id,
                            },
                          });
                        }}
                      >
                        编辑
                      </TypographyV2.Link>
                    ),
                    key: 'edit',
                    show: true,
                    authId: '77',
                  },
                  {
                    label: (
                      <TypographyV2.Link
                        authId="76"
                        onClick={() => {
                          openTab(routerMap.goodsStoreInfoAdd.route, {
                            search: {
                              copyId: record.id,
                            },
                          });
                        }}
                      >
                        复制
                      </TypographyV2.Link>
                    ),
                    key: 'copy',
                    show: true,
                    authId: '76',
                  },
                  {
                    label: (
                      <TableDeleteConfirm
                        batchResult={false}
                        singleMsgField="message"
                        authId="78"
                        onConfirm={() => {
                          return mutateBatchDelete({
                            ids: [record.id],
                          });
                        }}
                        reload={() => {
                          tableRef.current?.reload();
                        }}
                      />
                    ),
                    key: '删除',
                    show: true,
                    authId: '78',
                  },
                  {
                    label: (
                      <OperationLogModal
                        operateModule={routerMap.goodsStoreInfo.name} // 资料维度
                        searchSource={SystemLogType.ERP}
                        id={record.id}
                        tableId="1736304349"
                      />
                    ),
                    key: 'log',
                    show: true,
                  },
                ]}
              />
            );
          },
        },
      ];
    }, [
      openTab,
      sortList,
      handleConfirmPackage,
      checkAuth,
      supplierStatus,
      status,
      sources,
      tableRef,
      handleBatchRollout,
      mutateBatchDelete,
    ]);

  // 规格列表
  const specificationColumns: TableColumnType<any>[] = useMemo(() => {
    return [
      {
        title: '规格图',
        key: 'mainImageUrl',
        render: (img?: string) => {
          if (!img) {
            return null;
          }

          return <GoodsImage src={img} size="small" />;
        },
      },
      {
        title: '商品编码',
        key: 'code',
        sort: true,
        batchCopy: true,
        render: (
          text: string,
          record: {
            distributionType?: DistributionTypeEnum;
            id: string;
            type: GoodsCombineType;
          },
        ) => {
          if (!text) {
            return null;
          }

          return (
            <GoodsCodeWithTag
              type="link"
              text={text}
              distributionTagOnly
              distributionType={record.distributionType}
              combineType={record.type}
              textProps={{
                copyable: true,
                ellipsis: true,
                onClick: () => {
                  openTab(routerMap.goodsStoreInfoView.route, {
                    search: {
                      id: record.id,
                    },
                  });
                },
              }}
            />
          );
        },
      },
      {
        title: '资料名称',
        key: 'name',
        sort: true,
      },
      {
        title: '规格编码',
        key: 'skuCode',
        sort: true,
        batchCopy: true,
        render: (value) =>
          value ? (
            <TypographyV2.Text copyable>{value}</TypographyV2.Text>
          ) : (
            PLACEHOLDER
          ),
      },
      {
        title: '规格名称',
        key: 'skuName',
        sort: true,
      },
      {
        title: '关联商品',
        key: 'goodsName',
        sort: true,
        render: (text, record: GoodsStoreInfoListVO) => {
          if (!text) {
            return null;
          }

          const handleClick = () => {
            const { to, search } = getGoodsDetailRoute(
              record.type,
              record.distributionType,
              record.goodsId,
            );
            openTab(to, {
              search,
            });
          };

          return (
            <TypographyV2.Link onClick={handleClick}>{text}</TypographyV2.Link>
          );
        },
      },
      {
        title: 'ISBN',
        key: 'isbn',
        sort: true,
        batchCopy: true,
        render: (value) =>
          value ? (
            <TypographyV2.Text copyable>{value}</TypographyV2.Text>
          ) : (
            PLACEHOLDER
          ),
      },
      {
        title: '图书名称',
        key: 'booksName',
        sort: true,
      },
      {
        title: '定价',
        key: 'pricingPrice',
        sort: true,
      },
      {
        title: '出版社',
        key: 'publisherName',
        sort: true,
      },
      {
        title: '选品市场分类',
        key: 'category',
      },
      {
        title: '分销控价',
        key: 'priceControlFlag',
        titleRender: (title) => {
          return (
            <>
              <>{title}</>
              <SysTooltip title="仅支持对自有商品设置控价，分销商品继承供应商的控价信息且不可修改" />
            </>
          );
        },
        render: (value: boolean, record: GoodsStoreInfoListVO) => {
          if (value) {
            return <ControlPriceDetailModal id={record.goodsId} />;
          }

          return null;
        },
      },
      {
        title: '所属供应商',
        key: 'supplierName',
        sort: true,
      },
      {
        title: '供应商运费模板',
        key: 'supplierShippingTemplate',
      },
      {
        title: '运费收入模板',
        key: 'shippingTemplateName',
      },
      {
        title: '供货状态',
        key: 'supplierStatus',
        sort: true,
        render: (text) => {
          return (
            <Tag color={text === 3 ? 'red' : 'green'}>
              {supplierStatus.find((item) => item.value === text)?.label}
            </Tag>
          );
        },
      },
      {
        title: '库存',
        key: 'stock',
        render: (text) => {
          return text || 0;
        },
      },
      {
        title: '重量(kg)',
        key: 'weight',
        sort: true,
      },
      {
        title: '成本价',
        key: 'costPrice',
        sort: true,
      },
      {
        title: '最低售价',
        key: 'lowestPrice',
        sort: true,
      },
      {
        title: '标准售价',
        key: 'standardPrice',
        sort: true,
      },
      {
        title: '基础分销价',
        key: 'basicDistributionPrice',
        sort: true,
      },
      {
        title: '1级分销价',
        visible: false,
        key: 'l1',
        render: (_, record) => {
          return renderDistributionPrice(
            record.distributionPrices,
            DistributionLevel.L1,
          );
        },
      },
      {
        title: '2级分销价',
        visible: false,
        key: 'l2',
        render: (_, record) => {
          return renderDistributionPrice(
            record.distributionPrices,
            DistributionLevel.L2,
          );
        },
      },
      {
        title: '3级分销价',
        visible: false,
        key: 'l3',
        render: (_, record) => {
          return renderDistributionPrice(
            record.distributionPrices,
            DistributionLevel.L3,
          );
        },
      },
      {
        title: '4级分销价',
        visible: false,
        key: 'l4',
        render: (_, record) => {
          return renderDistributionPrice(
            record.distributionPrices,
            DistributionLevel.L4,
          );
        },
      },
      {
        title: '5级分销价',
        visible: false,
        key: 'l5',
        render: (_, record) => {
          return renderDistributionPrice(
            record.distributionPrices,
            DistributionLevel.L5,
          );
        },
      },
      {
        title: '资料状态',
        key: 'status',
        sort: true,
        render: (text) => {
          return status.find((item) => item.value === text)?.label;
        },
      },
      {
        title: '资料来源',
        key: 'source',
        sort: true,
        render: (text: any) => {
          return sources.find((item) => item.value === text)?.label;
        },
      },
      {
        title: '创建时间',
        key: 'gmtCreate',
        width: 'time',
        sort: true,
      },
      {
        title: '操作',
        key: 'action',
        fixed: 'right',
        width: 220,
        render: (_, record: GoodsStoreInfoListVO) => {
          return (
            <TableOperationGroup
              operationList={[
                {
                  label: (
                    <TypographyV2.Link
                      authId="77"
                      onClick={() => {
                        openTab(routerMap.goodsStoreInfoEdit.route, {
                          search: {
                            id: record.id,
                          },
                        });
                      }}
                    >
                      编辑
                    </TypographyV2.Link>
                  ),
                  authId: '77',
                  key: 'edit',
                  show: true,
                },
                {
                  label: (
                    <OperationLogModal
                      operateModule={routerMap.goodsStoreInfo.name} // 规格维度
                      searchSource={SystemLogType.ERP}
                      id={record.id}
                      tableId="1736304362"
                    />
                  ),
                  key: 'log',
                  show: true,
                },
              ]}
            />
          );
        },
      },
    ];
  }, [openTab, sources, status, supplierStatus]);

  return { materialColumns, specificationColumns };
};

const getSupplierStatusTagColor = (text: SupplierStatusEnum) => {
  switch (text) {
    case SupplierStatusEnum['停止供货']:
      return 'red';
    case SupplierStatusEnum['部分供货']:
      return 'orange';
    default:
      return 'green';
  }
};
