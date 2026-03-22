import type { TreeDataNodeWithParents } from '@slt/base-ui';
import { useQuery } from '@slt/net-query';
import {
  bmsMarketGoodsSpuBossSearchUrl,
  bossGoodsCategoryQueryTree,
  OfficialGoodsType,
} from '@slt/services';
import type { CommonRecord } from '@slt/base-utils';
import { useCallback, useState } from 'react';
import { SelectionModal } from '../../selectionModal/SelectionModal';
import type { AddMarketGoodsModalProps } from './AddMarketGoodsModal.type';
import { searchColumns, tableColumns } from './columns';

/**
 * @description 添加选品市场已上架商品
 * @author anye
 * @date 2024-12-17
 */
export const AddMarketGoodsModal = (props: AddMarketGoodsModalProps) => {
  const {
    title,
    tableId,
    selectionType,
    extraParams = {},
    tableRowKey = 'id',
    toolbar,
    trigger,
    onOk,
    onCancel,
    echoData,
    tableListRequestUrl = bmsMarketGoodsSpuBossSearchUrl,
    tableColumn = tableColumns,
    searchColumn = searchColumns,
    limitSelectedProducts = {
      num: 0,
      message: () => '',
    },
  } = props;

  const [extraTreeParams, setExtraTreeParams] = useState<CommonRecord>();

  const {
    data: treeData,
    reload: reloadTreeData,
    isLoading,
  } = useQuery<Array<TreeDataNodeWithParents>>(
    bossGoodsCategoryQueryTree({
      goodsTypeId: OfficialGoodsType['图书'],
      searchInputTree: false,
    }),
    {
      queryOptions: { enabled: false },
    },
  );

  const handleTrigger = useCallback(
    (onClick: () => void) => {
      return trigger(() => {
        reloadTreeData();
        onClick();
      });
    },
    [reloadTreeData, trigger],
  );

  const onModalCancel = useCallback(() => {
    onCancel?.();
    setExtraTreeParams({});
  }, [onCancel]);

  return (
    <SelectionModal
      title={title}
      tableId={tableId}
      bizTable={{
        toolbar,
        table: {
          id: tableId,
          columns: tableColumn,
          rowSelection: {
            type: selectionType,
            showSelectedCount: false,
          },
          rowKey: tableRowKey,
        },
        requestConfig: {
          api: { url: tableListRequestUrl },
          extraParams: {
            ...extraParams,
            ...extraTreeParams,
          },
        },
        search: {
          searchColumns: searchColumn,
          proportion: 2,
          style: { marginBottom: 0, padding: '4px 0 0' },
        },
        treeProps: {
          draggable: false,
          treeData,
          treeLoading: isLoading,
          showSearch: true,
          onClick: (_, node) => {
            setExtraTreeParams({ categoryIdList: [node.key || -1] });
          },
        },
      }}
      trigger={handleTrigger}
      panel={{ title: '已选商品', nameKey: 'platformDistributionSpuName' }}
      echoData={echoData}
      onOk={onOk}
      onCancel={onModalCancel}
      limitSelectedProducts={limitSelectedProducts}
      wrapperClassName="h-full"
    />
  );
};
