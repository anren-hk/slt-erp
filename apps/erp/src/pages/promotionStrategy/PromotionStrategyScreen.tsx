import { useOpenTab } from '@/hooks/useOpenTab';
import { useTabRefresh } from '@/hooks/useTabRefresh';
import { routerMap } from '@/router/routerMap';
import { Button, Flex } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import type { BizTableRef, QueryFormListItem } from '@slt/biz-ui';
import { BatchDropdown, BizTable } from '@slt/biz-ui';
import { useMutation } from '@slt/net-query';
import {
  basicPromotionStrategyDelete,
  basicPromotionStrategyEnable,
  basicPromotionStrategyPageUrl,
} from '@slt/services';
import { clsx } from 'clsx';
import type { ReactElement } from 'react';
import { useMemo, useRef } from 'react';
import { getTableColumns } from './columns';
import { GoodsCombineType } from '@slt/utils';
import { GoodsSkuDistributionType } from '@/components/biz';

/**
 * @description 促销规则页面
 * @author anye
 * @date 2024-10-31
 */
const PromotionStrategyScreen = () => {
  const tableRef = useRef<BizTableRef<CommonRecord>>(null);

  const { openTab } = useOpenTab();

  const { mutate: mutatePromotionStrategyEnable } = useMutation(
    basicPromotionStrategyEnable,
  );

  const { mutate: mutatePromotionStrategyDelete } = useMutation(
    basicPromotionStrategyDelete,
  );

  const reload = () => {
    tableRef.current?.reload();
  };

  const tableColumns = useMemo(() => {
    return getTableColumns({ reload, mutatePromotionStrategyDelete, openTab });
  }, [mutatePromotionStrategyDelete, openTab]);

  const searchColumns = useMemo(() => {
    const configs: QueryFormListItem[] = [
      {
        type: 'input',
        formItemProps: { label: '规则名称', name: 'name' },
        fieldProps: { placeholder: '请输入' },
      },
      {
        type: 'goodsTableSelect',
        key: 'goodsSkuId',
        fieldProps: {
          showDisabled: true,
          labelInValue: true,
          multiple: false,
          extraQueryGoodsParams: { type: GoodsCombineType['普通'], enable: 1 },
          acceptGoodsTabs: [
            GoodsSkuDistributionType['商品'],
            GoodsSkuDistributionType['分销'],
          ],
        },
        formItemProps: {
          label: '商品',
          name: 'goodsSkuId',
        },
      },
      {
        type: 'select',
        formItemProps: { label: '生效状态', name: 'enable' },
        fieldProps: {
          placeholder: '请选择',
          options: [
            { label: '启用', value: '1' },
            { label: '停用', value: '0' },
          ],
        },
      },
    ];
    return configs;
  }, []);

  const leftToolbar = useMemo((): ReactElement => {
    return (
      <Flex vertical={false} gap={8}>
        <Button
          authId="152"
          type="primary"
          onClick={() => {
            openTab(routerMap.promotionStrategyAdd.route);
          }}
        >
          新增规则
        </Button>

        <BatchDropdown
          tableRef={tableRef}
          enableProps={{
            authId: '156',
            batchResult: true,
            tableId: '1730881468',
            onConfirm: (ids) => {
              return mutatePromotionStrategyEnable({
                ids: ids.join(','),
                enable: 1,
              });
            },
          }}
          disableProps={{
            authId: '155',
            batchResult: true,
            tableId: '1730881477',
            onConfirm: (ids) => {
              return mutatePromotionStrategyEnable({
                ids: ids.join(','),
                enable: 0,
              });
            },
          }}
          deleteProps={{
            authId: '154',
            batchResult: true,
            tableId: '1730881484',
            getTableColumns: () => [
              { title: '失败数据', dataIndex: 'strategyName' },
              { title: '失败原因', dataIndex: 'errorMessage' },
            ],
            onConfirm: (ids) => {
              return mutatePromotionStrategyDelete({ ids: ids.join(',') });
            },
          }}
          reload={reload}
        />
      </Flex>
    );
  }, [mutatePromotionStrategyDelete, mutatePromotionStrategyEnable, openTab]);

  useTabRefresh({ refreshFunc: reload });

  return (
    <BizTable
      table={{
        id: '1730357315',
        columns: tableColumns,
        rowSelection: { type: 'checkbox' },
        tableRef,
        rowKey: 'id',
        wrapperClassName: clsx('px-sm'),
      }}
      toolbar={{ left: leftToolbar }}
      search={{ className: clsx('px-sm'), searchColumns }}
      requestConfig={{
        api: { url: basicPromotionStrategyPageUrl },
        beforeData: {
          beforeLabelInValueKeys: ['goodsSkuId'],
        },
      }}
    />
  );
};

export default PromotionStrategyScreen;
