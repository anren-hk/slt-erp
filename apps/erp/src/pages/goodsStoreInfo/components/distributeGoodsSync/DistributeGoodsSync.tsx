import { useCallback, useMemo, useRef, useState } from 'react';
import { Tag, type TableColumnType } from '@slt/base-ui';
import {
  ArrowLeftOutlined,
  Button,
  Flex,
  GoodsImage,
  message,
  Typography,
} from '@slt/base-ui';
import {
  BizTable,
  type BizTableRef,
  type QueryFormListItem,
} from '@slt/biz-ui';
import { useGoodsStoreInfoContext } from '../../context/PageContext';
import {
  basicDistributionMaterialSyncGoods,
  basicGoodsPageSpuUrl,
  basicSupplierMerchantSelectInput,
} from '@slt/services';
import { availabilityOptions } from '../../utils/enum';
import { useMutation } from '@slt/net-query';
import { SyncGoodsFailModal } from '../SyncGoodsFailModal';
import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import { DistributionPriceSynchronization } from './DistributionPriceSynchronization';
import { DistributionTypeEnum, GoodsCombineType } from '@slt/utils';

export const validateSynchronousSelectedRows = (
  rowKeys: React.Key[] | undefined,
  maxLimit = 1000,
) => {
  if (!rowKeys?.length) {
    message.error('请先勾选数据');
    return false;
  }

  if (rowKeys.length > maxLimit) {
    message.error(`单次操作最多支持勾选${maxLimit}条数据`);
    return false;
  }

  return true;
};

export const DistributeGoodsSync = () => {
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
          label: '商品编码',
          name: 'goodsNo',
        },
      },
      {
        type: 'input',
        formItemProps: {
          label: '商品名称',
          name: 'goodsName',
        },
      },
      {
        type: 'supplierSelect',
        formItemProps: {
          label: '供应商',
          name: 'supplierIds',
        },
        fieldProps: {
          placeholder: '请选择供应商',
          request: basicSupplierMerchantSelectInput,
          params: {
            cooperationStatus: 4,
          },
          mode: 'multiple',
        },
      },
      {
        formItemProps: {
          label: '是否组合',
          name: 'sign',
        },
        key: 'sign',
        type: 'select',
        fieldProps: {
          options: [
            {
              label: '是',
              value: GoodsCombineType.组合,
            },
            {
              label: '否',
              value: GoodsCombineType.普通,
            },
          ],
        },
      },
      {
        type: 'select',
        formItemProps: {
          label: '供货状态',
          name: 'availability',
        },
        fieldProps: {
          options: availabilityOptions,
          mode: 'multiple',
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
  const [dataSource, setDataSource] = useState<any[]>([]);

  const { openTab } = useOpenTab();

  // 勾选同步
  const handleSelectedSync = useCallback(async () => {
    const rowKeys = tableRef.current?.getSelectedRows().selectedRowKeys;

    if (!validateSynchronousSelectedRows(rowKeys)) {
      return;
    }

    setSyncType('selected');

    const { success, data } = await syncGoods({
      // 2按分销品同步
      type: 2,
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
          <DistributionPriceSynchronization tableRef={tableRef} authId="2310" />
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
        title: '商品编码',
        key: 'goodsNo',
        width: 200,
      },
      {
        title: '商品名称',
        key: 'goodsName',
        width: 200,
      },
      {
        title: '供应商',
        key: 'supplierName',
      },
      {
        title: '供货状态',
        key: 'availabilityName',
      },
      {
        title: '创建时间',
        key: 'gmtCreate',
        width: 'time',
      },
      {
        title: '关联资料',
        key: 'platformDistributionId',
        render: (_: string, record: any) => {
          const { id, platformDistributionId, platformDistributionName } =
            record;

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
              分销商品管理
            </Typography.Text>
          </Typography.Text>
        </Flex>
      </Flex>
      <Flex flex={1} className="w-full">
        <BizTable
          search={{ searchColumns: queryColumns }}
          requestConfig={{
            api: () => ({
              url: basicGoodsPageSpuUrl,
            }),
            extraParams: {
              platQueryType: 1,
              // 1：分销商品
              distributionType: DistributionTypeEnum.Distribution,
              // 过滤组合品
              type: GoodsCombineType.普通,
            },
          }}
          toolbar={toolbar}
          table={{
            id: '1731141522429',
            columns: tableColumns,
            wrapperClassName: 'px-sm',
            rowSelection: {
              type: 'checkbox',
            },
            rowKey: 'id',
            tableRef,
          }}
        />
      </Flex>
      <SyncGoodsFailModal
        open={open}
        dataSource={dataSource}
        onClose={() => setOpen(false)}
      />
    </Flex>
  );
};
