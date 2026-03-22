import { Form, PlusOutlined, Space, Tabs, Typography } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import { useMutation } from '@slt/net-query';
import {
  basicGoodsCategorySpuQueryTree,
  basicGoodsPageSpuUrl,
  type BasicGoodsListQueryParams,
  type CategorySpuQueryTreeDTO,
} from '@slt/services';
import { useCallback, useMemo, useRef, useState, type ReactNode } from 'react';
import { SelectionModal, type BizTableRef } from '@slt/biz-ui';
import { getSearchColumns, getTableColumns } from './columns';
import type { AddPlatformInfoModalProps } from './types';
import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import { useTabRefresh } from '@/hooks/useTabRefresh';
import type { GoodsTableSelectFormValues } from '../appConfigForm/formComponents/goodsTableSelect/types';
import {
  defaultDistributionTypes,
  distributionTypeMap,
  GoodsSkuDistributionType,
} from '../addGoodsModal/constants';
import { GoodsCombineType } from '@slt/utils';

/**
 * @description 添加平台铺货资料（添加控价商品）弹窗
 * @author anye
 * @date 2024-11-13
 */
export const AddPlatformInfoModal = (props: AddPlatformInfoModalProps) => {
  const {
    title,
    tableId,
    selectionType,
    toolbar: toolbarProps,
    trigger,
    onOk,
    onCancel,
    echoData,
    distributionTypes,
    initialDistributionType = GoodsSkuDistributionType['商品'],
  } = props;
  const [form] = Form.useForm<GoodsTableSelectFormValues>();
  const [distributionType, setDistributionType] =
    useState<GoodsSkuDistributionType>(initialDistributionType);
  const [extraTreeParams, setExtraTreeParams] = useState<CommonRecord>();
  const tableRef = useRef<BizTableRef<CommonRecord>>(null);

  const { openTab } = useOpenTab();

  const [treeData, setTreeData] = useState<CategorySpuQueryTreeDTO[]>([]);
  const { mutate: goodsCategorySpuQueryTree, isMutating: isLoading } =
    useMutation(basicGoodsCategorySpuQueryTree);

  const onModalCancel = useCallback(() => {
    setDistributionType(initialDistributionType);
    onCancel?.();
    setExtraTreeParams({});
  }, [onCancel]);

  const handleJumpAddGoods = useCallback(() => {
    if (distributionType === GoodsSkuDistributionType['商品']) {
      openTab(routerMap.goodsInfoAdd.route);
    } else if (distributionType === GoodsSkuDistributionType['组合']) {
      openTab(routerMap.combinationGoodsAdd.route);
    } else if (distributionType === GoodsSkuDistributionType['分销组合']) {
      openTab(routerMap.distributionCombinationGoodsAdd.route);
    }
  }, [distributionType, openTab]);

  const tableColumns = useMemo(() => {
    return getTableColumns(distributionType);
  }, [distributionType]);

  const searchColumns = useMemo(() => {
    return getSearchColumns(distributionType);
  }, [distributionType]);

  const toolbar = useMemo(() => {
    const { left, right } = toolbarProps ?? {};
    return {
      left: (
        <Space>
          <Typography.Link authId="76" onClick={handleJumpAddGoods}>
            <PlusOutlined className="mr-xxs" />
            新增
          </Typography.Link>
          {left}
        </Space>
      ),
      right,
    };
  }, [toolbarProps, handleJumpAddGoods]);

  const requestParams: BasicGoodsListQueryParams = useMemo(() => {
    if (distributionType === GoodsSkuDistributionType.商品) {
      return {
        enable: 1,
        type: GoodsCombineType.普通,
        distributionType: GoodsSkuDistributionType.商品,
      };
    }
    return {
      enable: 1,
      type: GoodsCombineType.组合,
      distributionType: GoodsSkuDistributionType.商品,
    };
  }, [distributionType]);

  const queryCategoryTreeData = useCallback(
    async (distributionType?: string) => {
      let goodsType = GoodsCombineType['普通'];
      let tenantType = undefined;

      if (
        distributionType === GoodsSkuDistributionType['组合'] ||
        distributionType === GoodsSkuDistributionType['分销组合']
      ) {
        goodsType = GoodsCombineType['组合'];
        tenantType = 2;
      }

      const res = await goodsCategorySpuQueryTree({
        goodsType,
        defaultCategory: true,
        tenantType,
      });
      if (res.success && res.data) {
        setTreeData(res.data);
      }
    },
    [goodsCategorySpuQueryTree],
  );

  const topSlot = useMemo((): ReactNode => {
    const types: Array<GoodsSkuDistributionType> = distributionTypes
      ? Array.from(new Set(distributionTypes))
      : defaultDistributionTypes;

    return (
      <Tabs
        items={types.map((key) => ({ label: distributionTypeMap[key], key }))}
        activeKey={distributionType}
        onChange={(key) => {
          form.resetFields();
          setDistributionType(key as GoodsSkuDistributionType);
          setExtraTreeParams({});
          void queryCategoryTreeData(key);
        }}
      />
    );
  }, [distributionType, distributionTypes, form, queryCategoryTreeData]);

  const handleTrigger = useCallback(
    (onClick: () => void) => {
      return trigger(() => {
        void queryCategoryTreeData();
        onClick();
      });
    },
    [queryCategoryTreeData, trigger],
  );

  useTabRefresh({
    refreshFunc: () => {
      tableRef.current?.reload();
    },
  });

  return (
    <SelectionModal
      title={title}
      tableId={tableId}
      wrapperClassName="h-full"
      bizTable={{
        toolbar,
        table: {
          id: tableId,
          tableRef,
          columns: tableColumns,
          columnsSetting: true,
          rowSelection: {
            type: selectionType,
            showSelectedCount: false,
          },
          rowKey: 'id',
        },
        requestConfig: {
          api: { url: basicGoodsPageSpuUrl },
          extraParams: {
            ...extraTreeParams,
            ...requestParams,
          },
        },
        search: {
          form,
          searchColumns,
          proportion: 2,
          style: {
            marginBottom: 0,
            padding: '4px 0 0',
          },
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
      slots={{ top: topSlot }}
      trigger={handleTrigger}
      panel={{ title: '已选资料', nameKey: 'goodsName' }}
      echoData={echoData}
      onOk={onOk}
      onCancel={onModalCancel}
    />
  );
};
