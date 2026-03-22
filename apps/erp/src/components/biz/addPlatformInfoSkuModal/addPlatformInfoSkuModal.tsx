import {
  basicDistributionFindMaterialSkuPageApi,
  bossGoodsCategoryQueryTree,
  OfficialGoodsType,
} from '@slt/services';
import { SelectionModal } from '@slt/biz-ui';
import type { AddPlatformInfoSkuModalProps } from './types';
import { tableColumns, searchColumns } from './columns';
import { useCallback, useMemo, useState } from 'react';
import { useQuery } from '@slt/net-query';
import {
  PlusOutlined,
  Space,
  Typography,
  type TreeDataNodeWithParents,
} from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';

/**
 * @description 添加平台铺货SKU弹窗
 * @author anye
 * @date 2024-11-13
 */
export const AddPlatformInfoSkuModal = (
  props: AddPlatformInfoSkuModalProps,
) => {
  const {
    title,
    tableId,
    selectionType,
    toolbar: toolbarProps,
    disabledItems,
    trigger,
    onOk,
    onCancel,
    echoData,
  } = props;

  const [extraTreeParams, setExtraTreeParams] = useState<CommonRecord>();

  const { openTab } = useOpenTab();

  const {
    data: treeData,
    reload: reloadTreeData,
    isLoading,
  } = useQuery<Array<TreeDataNodeWithParents>>(
    bossGoodsCategoryQueryTree({
      goodsTypeId: OfficialGoodsType['图书'],
    }),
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

  const toolbar = useMemo(() => {
    const { left, right } = toolbarProps ?? {};
    return {
      left: (
        <Space>
          <Typography.Link
            authId="76"
            onClick={() => {
              openTab(routerMap.goodsStoreInfoAdd.route);
            }}
          >
            <PlusOutlined className="mr-xxs" />
            新增
          </Typography.Link>
          {left}
        </Space>
      ),
      right,
    };
  }, [toolbarProps, openTab]);

  return (
    <SelectionModal
      title={title}
      tableId={tableId}
      wrapperClassName="h-full"
      bizTable={{
        toolbar,
        table: {
          id: tableId,
          columns: tableColumns,
          rowSelection: {
            type: selectionType,
            columnWidth: 50,
            showSelectedCount: false,
            getCheckboxProps: (record: CommonRecord) => {
              return {
                disabled: disabledItems?.includes(record.skuId),
              };
            },
          },
          rowKey: 'skuId',
        },
        requestConfig: {
          api: { url: basicDistributionFindMaterialSkuPageApi },
          extraParams: {
            // 1 全部供货、2部分供货、3停止供货
            supplierStatus: [1, 2],
            categoryIds: extraTreeParams?.categoryId,
          },
        },
        search: {
          searchColumns,
          proportion: 2,
          style: { marginBottom: 0, padding: '4px 0 0' },
        },
        treeProps: {
          draggable: false,
          treeData,
          treeLoading: isLoading,
          showSearch: true,
          className: 'h-full overflow-y-auto',
          onClick: (_, node) => {
            setExtraTreeParams({ categoryId: node.key || -1 });
          },
        },
      }}
      trigger={handleTrigger}
      panel={{ title: '已选规格', nameKey: 'skuName' }}
      echoData={echoData}
      onOk={onOk}
      onCancel={onCancel}
    />
  );
};
