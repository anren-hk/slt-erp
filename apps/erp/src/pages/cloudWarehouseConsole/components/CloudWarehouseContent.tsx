import { Empty, Flex, Spin, Typography, type TabsProps } from '@slt/base-ui';
import { useQuery } from '@slt/net-query';
import {
  cloudWarehouseDockingList,
  type CloudWarehouseDockingDTO,
} from '@slt/services';
import { OwnerItem } from './OwnerItem';
import { WarehouseItem } from './WarehouseItem';
import { WarehouseDataTabs } from './WarehouseDataTabs';
import { OwnerWarehouseData } from './OwnerWarehouseData';
import { CloudWarehouseConsoleContextProvider } from '../context/store';
import { useEffect, useState } from 'react';
import { LogisticsMapping } from './logisticsMapping/LogisticsMapping';
import { GoodsMapping } from './goodsMapping/GoodsMapping';
import { CloudWarehouseData } from './CloudWarehouseData';
import { AppKeyConfigTypeEnum } from '../utils';
import { WarehouseSettingsModal } from '@/components/biz';
import { ErpGoodsMapping } from './erpGoodsMapping/ErpGoodsMapping';

interface Props {
  type: 'oms' | 'wms';
}

export const CloudWarehouseContent = ({ type }: Props) => {
  const { data, isFirstLoading, reload } = useQuery(
    cloudWarehouseDockingList({
      appKeyConfigType:
        type === 'oms' ? AppKeyConfigTypeEnum.OMS : AppKeyConfigTypeEnum.WMS,
    }),
  );

  const [activeWarehouse, setActiveWarehouse] = useState<
    CloudWarehouseDockingDTO | undefined
  >();

  useEffect(() => {
    if (data?.length) {
      setActiveWarehouse(data[0]);
    }
  }, [data]);

  const warehouseItems: TabsProps['items'] = [
    {
      key: '1',
      label: '云仓数据',
      children: <OwnerWarehouseData />,
    },
    {
      key: '2',
      label: '云仓物流映射',
      children: <LogisticsMapping />,
    },
    {
      key: '3',
      label: '云仓商品映射',
      children: <GoodsMapping />,
    },
  ];

  const cloudWarehouseItems: TabsProps['items'] = [
    {
      key: '1',
      label: '货主数据',
      children: <CloudWarehouseData />,
    },
    {
      key: '2',
      label: 'ERP商品映射',
      children: <ErpGoodsMapping />,
    },
  ];

  const contentRender = (
    <WarehouseDataTabs
      items={type === 'oms' ? cloudWarehouseItems : warehouseItems}
    />
  );

  return !isFirstLoading ? (
    <CloudWarehouseConsoleContextProvider
      value={{
        activeWarehouse,
        reload: () => {
          void reload();
        },
      }}
    >
      <Flex className="h-full">
        <Flex
          vertical
          flex="none"
          gap={16}
          className="h-full w-[312px] border-r border-solid border-fill-secondary bg-white pb-sm pt-base"
        >
          <Flex
            flex="none"
            justify="space-between"
            align="center"
            className="px-sm"
          >
            <Typography.Text className="text-lg font-strong">
              {type === 'oms' ? '货主' : '云仓'}列表
            </Typography.Text>
            <WarehouseSettingsModal
              type={type}
              trigger={
                <Typography.Link authId={type === 'oms' ? '837' : '838'}>
                  {type === 'oms' ? '新增货主' : '新增云仓'}
                </Typography.Link>
              }
              onSuccess={() => {
                void reload();
              }}
            />
          </Flex>
          <Flex vertical gap={16} flex={1} className="overflow-y-auto px-sm">
            {data?.length ? (
              data.map((item) =>
                type === 'oms' ? (
                  <OwnerItem
                    key={item.id}
                    data={item}
                    isActive={activeWarehouse?.id === item.id}
                    onChange={setActiveWarehouse}
                  />
                ) : (
                  <WarehouseItem
                    key={item.id}
                    data={item}
                    isActive={activeWarehouse?.id === item.id}
                    onChange={setActiveWarehouse}
                  />
                ),
              )
            ) : (
              <Flex align="center" justify="center" className="h-full w-full">
                <Empty />
              </Flex>
            )}
          </Flex>
        </Flex>
        <Flex flex={1} className="w-0">
          {activeWarehouse?.id ? (
            contentRender
          ) : (
            <Flex
              align="center"
              justify="center"
              className="h-full w-full bg-white"
            >
              <Empty />
            </Flex>
          )}
        </Flex>
      </Flex>
    </CloudWarehouseConsoleContextProvider>
  ) : (
    <Spin className="flex h-full w-full items-center justify-center" />
  );
};
