import { ShopAuthStatus } from '@/components/biz';
import { useOpenTab } from '@/hooks/useOpenTab';
import type { ItemSaleStatus } from '@/pages/storeGoods/enum';
import { itemSaleStatusOptions } from '@/pages/storeGoods/enum';
import { routerMap } from '@/router/routerMap';
import type { TableColumnType } from '@slt/base-ui';
import {
  ArrowLeftOutlined,
  Button,
  Condition,
  Empty,
  ExclamationCircleOutlined,
  Flex,
  GoodsImage,
  Image,
  Input,
  msgError,
  msgSuccess,
  Partition,
  PlusOutlined,
  Radio,
  Tag,
  Tooltip,
  Typography,
} from '@slt/base-ui';
import {
  BizTable,
  type BizTableRef,
  type QueryFormListItem,
} from '@slt/biz-ui';
import { useMutation, useQuery } from '@slt/net-query';
import {
  basicDistributionMaterialSyncGoods,
  basicGoodsChangeConfigSyncQueryConfigByType,
  basicItemPlatformQueryByShopApi,
  basicQueryShopList,
  ShopGoodsLocalGoodsSettingDimensionEnum,
  type PlatformItemVO,
  type QueryShopListDTO,
  type ValidateBOSItem,
} from '@slt/services';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useGoodsStoreInfoContext } from '../../context/PageContext';
import { useRefreshStoreGoodsSync } from '../../hooks/useRefreshStoreGoodsSync';
import { validateSynchronousSelectedRows } from '../distributeGoodsSync/DistributeGoodsSync';
import { SyncResultModal } from './SyncResultModal';
import GenLocalGoodSetting from '@/pages/storeGoods/components/GenLocalGoodSetting';
import { SyncGoodsFailModal } from '../SyncGoodsFailModal';
import { GoodsInfoSyncConfigType } from '@slt/utils';
import { authIdsMap } from '@/constants/authIds';

export const StoreGoodsSync = () => {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [shopList, setShopList] = useState<QueryShopListDTO[]>([]);
  const [searchKey, setSearchKey] = useState('');
  const [syncType, setSyncType] = useState<'selected' | 'all'>('selected');

  const selectedShop = useMemo(() => {
    return shopList.find((item) => item.id === selectedId) || null;
  }, [selectedId, shopList]);

  const { data: allShopList, reload } = useQuery(
    basicQueryShopList({
      extStatus: ShopAuthStatus.Authorized,
      page: 1,
      pageSize: 999,
    }),
  );

  const { data: configData, reload: reloadConfigData } = useQuery(
    basicGoodsChangeConfigSyncQueryConfigByType(GoodsInfoSyncConfigType.商品),
  );

  const configText = useMemo(() => {
    if (configData?.itemToLocalType) {
      return configData?.itemToLocalType ===
        ShopGoodsLocalGoodsSettingDimensionEnum.店铺商品
        ? '按商品维度生成'
        : '按规格维度生成';
    }
  }, [configData]);

  const { openTab } = useOpenTab();

  const { tableRef: storeGoodsTableRef } = useGoodsStoreInfoContext();
  const { refresh, loading } = useRefreshStoreGoodsSync(() => {
    void reload();
    tableRef.current?.reload();
  });

  useEffect(() => {
    if (allShopList?.list.length) {
      setShopList((prev) => {
        if (prev === shopList) {
          return allShopList.list;
        }
        return prev;
      });

      if (!selectedId && allShopList.list.length) {
        setSelectedId(allShopList.list[0].id ?? null);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allShopList]);

  const tableRef = useRef<BizTableRef<PlatformItemVO>>(null);

  const { mutate: syncGoods, isMutating } = useMutation(
    basicDistributionMaterialSyncGoods,
  );

  const [open, setOpen] = useState(false);
  const [dataSource, setDataSource] = useState<ValidateBOSItem[]>([]);

  const [syncTotal, setSyncTotal] = useState<number>(0);

  // 勾选同步
  const handleSelectedSync = useCallback(async () => {
    const rowKeys = tableRef.current?.getSelectedRows().selectedRowKeys;
    if (!validateSynchronousSelectedRows(rowKeys)) {
      return;
    }

    if (!selectedShop?.id) {
      msgError('请先选择店铺');
      return;
    }

    setSyncType('selected');

    const { success, data } = await syncGoods({
      type: 3,
      shopId: selectedShop.id,
      goodsIds: rowKeys,
    });

    if (success && !data?.validateBOS?.length) {
      msgSuccess('同步成功并自动过滤已同步过的数据');
    } else {
      if (data?.validateBOS?.length) {
        setDataSource(data.validateBOS);
        setSyncTotal(data.totalCount);
        setOpen(true);
      }
    }

    if (success) {
      tableRef.current?.reload();
      storeGoodsTableRef.current?.reload();
    }
  }, [selectedShop, storeGoodsTableRef, syncGoods]);

  const queryColumns: QueryFormListItem[] = useMemo(
    () => [
      {
        type: 'select',
        formItemProps: {
          initialValue: 0,
          label: '同步状态',
          name: 'syncStatus',
        },
        fieldProps: {
          options: [
            { label: '已同步', value: 1 },
            { label: '未同步', value: 0 },
          ],
        },
      },
      {
        type: 'input',
        formItemProps: {
          label: '商品编码',
          name: 'platformItemNo',
        },
      },
      {
        type: 'input',
        formItemProps: {
          label: '商品名称',
          name: 'platformItemName',
        },
      },
      {
        type: 'select',
        formItemProps: {
          label: '状态',
          name: 'platformState',
        },
        fieldProps: {
          options: itemSaleStatusOptions,
        },
      },
    ],
    [],
  );

  const toolbar = useMemo(() => {
    return {
      left: (
        <Flex justify="space-between" align="center" className="w-full">
          <Flex gap={15} align="center">
            <Button
              type="primary"
              loading={syncType === 'selected' ? isMutating : false}
              onClick={handleSelectedSync}
            >
              勾选同步
            </Button>
            <Typography.Text>
              当前生成本地商品方式：{configText}
            </Typography.Text>
            <GenLocalGoodSetting
              syncConfigType={GoodsInfoSyncConfigType.商品}
              trigger={
                <Typography.Link
                  authId={authIdsMap.shopGoodsManagement.genLocalGoodsSetting}
                >
                  设置
                </Typography.Link>
              }
              tableRef={tableRef}
              onConfirm={() => reloadConfigData()}
            />
          </Flex>
          <Flex>
            <Tooltip
              placement="bottomRight"
              getPopupContainer={(trigger) => trigger.parentNode as HTMLElement}
              title={
                <Flex vertical className="text-[white]">
                  <ul className="space-y-1">
                    <li>同步店铺商品到平台铺货资料后会生成本地商品信息</li>
                    <li>
                      1、店铺商品编码或规格编码为空时，无法生成本地商品信息会导致同步失败，请在店铺后台完善后并重新下载再同步
                    </li>
                    <li>
                      2、如果店铺规格编码在本地商品中已经存在，则该店铺商品不支持同步，请从商品信息同步
                    </li>
                    <li>
                      3、同步到平台铺货资料支持按照店铺商品维度/规格维度生成对应的本地商品，受
                      <Typography.Link
                        authId="93"
                        onClick={() =>
                          openTab(routerMap.storeGoods.route, {
                            tabSearch: {
                              openGenLocalGoodSetting: true,
                            },
                          })
                        }
                      >
                        【店铺商品-生成本地商品设置】
                      </Typography.Link>
                    </li>
                    <li>4、如果店铺商品已删除，则不会在列表中展示</li>
                    <li>5、如果店铺规格已删除，则已删除的规格不会同步</li>
                  </ul>
                </Flex>
              }
            >
              <ExclamationCircleOutlined
                style={{ fontSize: '12px' }}
                className="text-description"
              />
              <Typography.Text type="secondary" className="ml-xxs mr-[20px]">
                同步店铺商品说明
              </Typography.Text>
            </Tooltip>
          </Flex>
        </Flex>
      ),
    };
  }, [syncType, isMutating, handleSelectedSync, openTab, configText]);

  const tableColumns = useMemo<TableColumnType<PlatformItemVO>[]>(
    () => [
      {
        title: '图片',
        key: 'platformItemImage',
        render: (img?: string) => {
          if (!img) {
            return null;
          }

          return <GoodsImage src={img} size="small" />;
        },
      },
      {
        title: '商品编码',
        key: 'platformItemNo',
      },
      {
        title: '商品名称',
        key: 'platformItemName',
      },
      {
        title: '状态',
        key: 'platformState',
        render: (state: ItemSaleStatus) => {
          return itemSaleStatusOptions.find((item) => item.value === state)
            ?.label;
        },
      },
      {
        title: '创建时间',
        key: 'createTime',
        width: 'time',
      },
      {
        title: '关联资料',
        key: 'platformDistributionId',
        render: (_: string, record) => {
          const { platformDistributionId, platformDistributionName } = record;

          if (!platformDistributionId) {
            return null;
          }

          return (
            <Typography.Link
              onClick={() =>
                openTab(routerMap.goodsStoreInfoView.route, {
                  search: {
                    id: platformDistributionId,
                  },
                })
              }
            >
              {platformDistributionName}
            </Typography.Link>
          );
        },
      },
      {
        title: '同步状态',
        key: 'sync',
        render: (value: boolean) => {
          return value ? (
            <Tag color="green">已同步</Tag>
          ) : (
            <Tag color="red">未同步</Tag>
          );
        },
      },
    ],
    [openTab],
  );

  const { setPageType } = useGoodsStoreInfoContext();

  const handleReset = () => {
    setSearchKey('');
    setShopList(allShopList?.list || []);
  };

  const handleLocalSearch = () => {
    let filteredShopList;
    if (!searchKey) {
      filteredShopList = allShopList?.list || [];
    } else {
      filteredShopList = shopList.filter((item) =>
        item.shopName?.includes(searchKey),
      );
    }

    setShopList(filteredShopList);
    if (filteredShopList.length > 0) {
      setSelectedId(filteredShopList[0].id);
    }
  };

  const handleAddShop = () => {
    openTab(routerMap.shopManagement.route);
  };

  const handleRefresh = () => {
    if (!loading && selectedShop?.id) {
      void refresh(
        selectedShop.id.toString(),
        selectedShop.platformType,
        selectedShop.platformDistributionItemSyncTime,
      );
    }
  };

  return (
    <Flex vertical className="h-full w-full">
      <Flex className="mb-xs bg-white px-sm py-[6px]">
        <Flex
          gap={4}
          className="cursor-pointer text-base text-text"
          onClick={() => setPageType(null)}
        >
          <ArrowLeftOutlined size={16} />
          <Typography.Text className="text-base">返回</Typography.Text>
        </Flex>
      </Flex>
      <Flex className="h-full w-full">
        <Partition
          title="选择线上店铺"
          className="h-full w-[30%] [@media(min-width:1920px)]:w-[20%]"
          extraNode={
            <Flex gap={2}>
              <PlusOutlined className="text-lg text-info" />
              <Typography.Link className="text-base" onClick={handleAddShop}>
                新增店铺
              </Typography.Link>
            </Flex>
          }
        >
          <Flex gap={16} justify="space-between">
            <Flex gap={4} align="center" className="w-full">
              <Typography.Text className="flex-none">店铺名称</Typography.Text>
              <Input
                placeholder="请输入店铺名称搜索"
                value={searchKey}
                className="w-[65%]"
                onChange={(e) => setSearchKey(e.target.value)}
              />
            </Flex>
            <Flex gap={8}>
              <Button onClick={handleReset}>重置</Button>
              <Button type="primary" onClick={handleLocalSearch}>
                查询
              </Button>
            </Flex>
          </Flex>
          <Flex
            className="mb-sm mt-base overflow-y-auto"
            style={{ maxHeight: 'calc(100vh - 240px)' }}
          >
            <Flex vertical className="h-full w-full gap-x-base gap-y-sm">
              {shopList.length ? (
                <Radio.Group
                  value={selectedShop?.id}
                  onChange={(e) => {
                    tableRef.current?.setSelectedRows([]);
                    setSelectedId(e.target.value);
                  }}
                >
                  <Flex vertical gap={16}>
                    {shopList.map((item) => (
                      <Radio key={item.id} value={item.id}>
                        <Flex gap={4} align="center">
                          <Image
                            src={item.platformLogoUrl}
                            className="!h-md !w-md rounded-full"
                            preview={false}
                          />
                          <Typography.Text
                            ellipsis={{ tooltip: true }}
                            className="w-[260px] text-base"
                          >
                            {item.shopName}
                          </Typography.Text>
                        </Flex>
                      </Radio>
                    ))}
                  </Flex>
                </Radio.Group>
              ) : (
                <Flex justify="center" align="center" className="h-full w-full">
                  <Empty />
                </Flex>
              )}
            </Flex>
          </Flex>
        </Partition>
        <div className="h-xs w-[8px] bg-fill-tertiary" />
        <Flex
          vertical
          className="h-full w-[70%] bg-white [@media(min-width:1920px)]:w-[80%]"
        >
          <Flex gap={4} align="center " className="bg-white pl-sm pt-sm">
            <Condition visible={!!selectedShop?.platformLogoUrl}>
              <Image
                src={selectedShop?.platformLogoUrl}
                className="!h-md !w-md rounded-full"
                preview={false}
              />
            </Condition>

            <Typography.Text className="font-medium text-base">
              {selectedShop?.shopName}
            </Typography.Text>
            {selectedShop?.platformDistributionItemSyncTime ? (
              <Typography.Text className="text-sm text-description">
                最近一次数据同步时间：
                {selectedShop.platformDistributionItemSyncTime}
              </Typography.Text>
            ) : null}
          </Flex>

          <Flex flex={1} className="w-full">
            {selectedShop ? (
              <BizTable
                search={{
                  searchColumns: queryColumns,
                  style: {
                    padding: '0 10px 4px 0',
                  },
                }}
                requestConfig={{
                  api: () => ({
                    url: basicItemPlatformQueryByShopApi,
                  }),
                  extraParams: {
                    shopId: selectedShop.id,
                    existSkuNotMarkDelete: 1,
                  },
                }}
                toolbar={toolbar}
                table={{
                  wrapperClassName: 'px-sm',
                  id: '1731142522449',
                  columns: tableColumns,
                  rowKey: 'platformItemId',
                  rowSelection: {
                    type: 'checkbox',
                  },
                  tableRef,
                }}
              />
            ) : (
              <Flex className="h-full w-full items-center justify-center">
                <Empty description="请选择店铺" />
              </Flex>
            )}
          </Flex>
        </Flex>
      </Flex>
      <SyncResultModal
        open={open}
        dataSource={dataSource}
        onClose={() => setOpen(false)}
        syncTotal={syncTotal}
      />
    </Flex>
  );
};
