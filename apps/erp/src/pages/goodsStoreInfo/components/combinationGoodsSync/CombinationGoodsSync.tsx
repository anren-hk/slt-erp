import type { TableColumnType } from '@slt/base-ui';
import {
  ArrowLeftOutlined,
  Button,
  Flex,
  GoodsImage,
  message,
  Tabs,
  Tag,
  Typography,
} from '@slt/base-ui';
import {
  BizTable,
  type BizTableRef,
  type QueryFormListItem,
} from '@slt/biz-ui';
import { useMutation } from '@slt/net-query';
import {
  basicDistributionMaterialSyncGoods,
  basicGoodsPageSpuUrl,
  type ValidateBOSItem,
} from '@slt/services';
import { useCallback, useMemo, useRef, useState } from 'react';
import { useGoodsStoreInfoContext } from '../../context/PageContext';
import { SyncGoodsFailModal } from '../SyncGoodsFailModal';
import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import { validateSynchronousSelectedRows } from '../distributeGoodsSync/DistributeGoodsSync';
import { DistributionTypeEnum, GoodsCombineType } from '@slt/utils';

export const CombinationGoodsSync = () => {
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
        type: 'batchInput',
        formItemProps: {
          label: '组合编码',
          name: 'goodsNo',
        },
      },
      {
        type: 'input',
        formItemProps: {
          label: '组合名称',
          name: 'goodsName',
        },
      },
    ],
    [],
  );

  const [syncType, setSyncType] = useState<'selected' | 'all'>('selected');

  const tableRef = useRef<BizTableRef<any>>(null);
  const { tableRef: storeGoodsTableRef } = useGoodsStoreInfoContext();

  const { mutate: syncGoods, isMutating } = useMutation(
    basicDistributionMaterialSyncGoods,
  );

  const [open, setOpen] = useState(false);
  const [dataSource, setDataSource] = useState<ValidateBOSItem[]>([]);

  const { openTab } = useOpenTab();

  // 勾选同步
  const handleSelectedSync = useCallback(async () => {
    const rowKeys = tableRef.current?.getSelectedRows().selectedRowKeys;
    if (!validateSynchronousSelectedRows(rowKeys)) {
      return;
    }

    setSyncType('selected');

    const { success, data } = await syncGoods({
      // 组合品同步
      type: 4,
      goodsIds: rowKeys,
    });

    if (success && !data?.validateBOS?.length) {
      message.success('同步成功并自动过滤已同步过的数据');
    } else {
      if (data?.validateBOS?.length) {
        setDataSource(data.validateBOS);
        setOpen(true);
      }
    }

    if (success) {
      tableRef.current?.reload();
      storeGoodsTableRef.current?.reload();
    }
  }, [storeGoodsTableRef, syncGoods]);

  const toolbar = useMemo(() => {
    return {
      left: (
        <Flex gap={8}>
          <Button
            type="primary"
            loading={syncType === 'selected' ? isMutating : false}
            onClick={handleSelectedSync}
          >
            勾选同步
          </Button>
        </Flex>
      ),
    };
  }, [syncType, isMutating, handleSelectedSync]);

  const tableColumns: TableColumnType<any>[] = useMemo(
    () => [
      {
        title: '主图',
        key: 'mainPicUrlList',
        render: (imgs?: Array<{ url: string }>) => {
          if (!imgs?.length) {
            return null;
          }

          return <GoodsImage src={imgs[0].url} size="small" />;
        },
      },
      {
        title: '组合编码',
        key: 'goodsNo',
        width: 200,
      },
      {
        title: '组合名称',
        key: 'goodsName',
        width: 200,
      },
      {
        title: '关联资料',
        key: 'platformDistributionId',
        render: (_: string, record: any) => {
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
        key: 'syncDistribution',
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

  return (
    <Flex vertical className="h-full w-full px-sm">
      <Flex className="mb-xs mt-sm px-sm">
        <Flex
          gap={4}
          className="cursor-pointer text-base text-text"
          onClick={() => setPageType(null)}
        >
          <ArrowLeftOutlined size={16} />
          <Typography.Text className="text-[14px]">返回</Typography.Text>
          <Typography.Text className="ml-sm text-[14px]">
            同步来源：
            <Typography.Text className="text-[14px] text-blue-6">
              组合商品管理
            </Typography.Text>
          </Typography.Text>
        </Flex>
      </Flex>
      <Flex flex={1} className="w-full bg-white">
        <Tabs
          className="tabs-full-height w-full px-sm"
          items={[
            {
              label: '自有组合',
              key: '1',
              children: (
                <>
                  <Flex flex={1} className="h-full w-full">
                    <BizTable
                      search={{ searchColumns: queryColumns }}
                      requestConfig={{
                        api: () => ({
                          url: basicGoodsPageSpuUrl,
                        }),
                        extraParams: {
                          // 填充关联资料
                          platQueryType: 1,
                          distributionType: DistributionTypeEnum.Owned,
                          type: GoodsCombineType.组合,
                        },
                      }}
                      toolbar={toolbar}
                      table={{
                        id: '1766821915',
                        columns: tableColumns,
                        rowSelection: {
                          type: 'checkbox',
                        },
                        rowKey: 'id',
                        tableRef,
                      }}
                    />
                  </Flex>
                  <SyncGoodsFailModal
                    scene="combination"
                    open={open}
                    dataSource={dataSource}
                    onClose={() => setOpen(false)}
                  />
                </>
              ),
            },
          ]}
        />
      </Flex>
    </Flex>
  );
};
