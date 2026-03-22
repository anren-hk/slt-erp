import { useCallback, useMemo, useRef, useState, type ReactNode } from 'react';
import { useOpenTab } from '@/hooks/useOpenTab';
import { useTabRefresh } from '@/hooks/useTabRefresh';
import { routerMap } from '@/router/routerMap';
import { Condition, Form, LinkButton, Space, Tabs } from '@slt/base-ui';
import { type CommonRecord } from '@slt/base-utils';
import { SelectionModal, type BizTableRef } from '@slt/biz-ui';
import { useMutation } from '@slt/net-query';
import {
  basicGoodsCategorySpuQueryTree,
  basicGoodsPageSkuUrl,
  type BasicGoodsListQueryParams,
  type BasicGoodsPageSkuDTO,
  type CategorySpuQueryTreeDTO,
} from '@slt/services';
import { DistributionTypeEnum, GoodsCombineType } from '@slt/utils';
import {
  getModalTableColumns,
  getModalTableSearchColumns,
} from '../../appConfigForm/formComponents/goodsTableSelect/data';
import {
  defaultDistributionTypes,
  distributionTypeMap,
  GoodsSkuDistributionType,
} from '../constants';
import { type AddGoodsSkuModalProps } from './AddGoodsSkuModal.type';
import { useStyles } from './styles';
import type { GoodsTableSelectFormValues } from '../../appConfigForm/formComponents/goodsTableSelect/types';
import { useBatchQuerySubGoodsList } from '../hooks/useQuerySubGoodsList';
import { useEditGoodsNum } from '../hooks/useEditGoodsNum';

const addGoodsAuthId = {
  [GoodsSkuDistributionType['商品']]: '63',
  // 分销商品暂无权限配置
  [GoodsSkuDistributionType['分销']]: '-1',
  [GoodsSkuDistributionType['组合']]: '792',
  [GoodsSkuDistributionType['分销组合']]: '792',
};

/**
 * @description 添加商品弹窗 - 规格维度
 * @author anye
 * @date 2024-11-11
 */
export const AddGoodsSkuModal = (props: AddGoodsSkuModalProps) => {
  const {
    title,
    tableId,
    selectionType,
    valueType,
    labelInValue,
    fieldNames,
    distributionTypes,
    extraParams = {},
    initialDistributionType = GoodsSkuDistributionType['商品'],
    tableRowKey = 'id',
    hideColumnKeys = [],
    panelNameKey = 'goodsName',
    needSubGoodsList = false,
    limitSelectedProducts,
    allowClear = false,
    clearSelectedRowsWhenPageSizeChange,
    goodsNumAttr,
    checkOnRow = !goodsNumAttr?.showGoodsNumInput, //TODO-开启商品数量录入和点击行选中该行，部分场景事件存在冲突待解决
    toolbar: renderToolbar,
    trigger,
    onOk,
    onCancel,
    echoData,
    onModalCanClose,
    showSupplierSearchColumns = true,
  } = props;

  const {
    showGoodsNumInput = false,
    goodsNumFieldName = 'goodsNum',
    goodsNumIsRequired = true,
    onGoodsNumValidate,
  } = goodsNumAttr || {};

  const [form] = Form.useForm<GoodsTableSelectFormValues>();
  const [distributionType, setDistributionType] =
    useState<GoodsSkuDistributionType>(initialDistributionType);
  const [extraTreeParams, setExtraTreeParams] = useState<CommonRecord>({});
  const [treeData, setTreeData] = useState<CategorySpuQueryTreeDTO[]>([]);
  const addGoodsSkuRef = useRef<BizTableRef<BasicGoodsPageSkuDTO>>(null);
  const selectionModalRef = useRef(null);
  const { styles } = useStyles();

  const { openTab } = useOpenTab();

  const { mutate: goodsCategorySpuQueryTree, isMutating: isLoading } =
    useMutation(basicGoodsCategorySpuQueryTree);

  const {
    getCurrentGoodsNum,
    onGoodsNumChange,
    onRowSelectionChange,
    updateSelectedGoodsNum,
    clearGoodsNum,
  } = useEditGoodsNum({
    tableRowKey,
    goodsNumFieldName,
    goodsNumIsRequired,
    tableRef: selectionModalRef,
    echoData,
  });

  const { isLoading: confirmLoading, batchQuerySubGoodsList } =
    useBatchQuerySubGoodsList({
      onOk:
        valueType !== 'select'
          ? (onOk as (list: BasicGoodsPageSkuDTO[]) => void)
          : null,
    });
  /**组合品tab */
  const isCombine = useMemo(() => {
    return distributionType === GoodsSkuDistributionType.组合;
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

  const onModalCancel = useCallback(() => {
    setDistributionType(initialDistributionType);
    setExtraTreeParams({});
    onCancel?.();
    clearGoodsNum();
  }, [initialDistributionType, onCancel, clearGoodsNum]);

  const handleTrigger = useCallback(
    (onClick: () => void) => {
      return trigger(() => {
        void queryCategoryTreeData();
        onClick();
      });
    },
    [queryCategoryTreeData, trigger],
  );

  const handleOk = useCallback(
    async (list: BasicGoodsPageSkuDTO[]) => {
      const newList = showGoodsNumInput
        ? (updateSelectedGoodsNum(list) as unknown as BasicGoodsPageSkuDTO[])
        : list;
      if (onGoodsNumValidate && !onGoodsNumValidate(newList)) {
        return false;
      }

      /**判断是否勾选了组合商品 */
      const hasSelectedCombineGoods = newList?.find(
        (item) => item.type === GoodsCombineType['组合'],
      );
      if (needSubGoodsList && hasSelectedCombineGoods) {
        return await batchQuerySubGoodsList(newList);
      } else {
        void (valueType !== 'select' && onOk(newList));
      }
    },
    [
      batchQuerySubGoodsList,
      needSubGoodsList,
      onGoodsNumValidate,
      onOk,
      showGoodsNumInput,
      updateSelectedGoodsNum,
      valueType,
    ],
  );

  const handleJumpAddGoods = useCallback(() => {
    // 根据当前的distributionType，跳转到不同的页面
    if (distributionType === GoodsSkuDistributionType['商品']) {
      openTab(routerMap.goodsInfoAdd.route);
    } else if (distributionType === GoodsSkuDistributionType['分销']) {
      // 分销商品没有新增页面
    } else if (distributionType === GoodsSkuDistributionType['组合']) {
      openTab(routerMap.combinationGoodsAdd.route);
    } else if (distributionType === GoodsSkuDistributionType['分销组合']) {
      openTab(routerMap.distributionCombinationGoodsAdd.route);
    }
  }, [distributionType, openTab]);

  const toolbar = useMemo(() => {
    const { left, right } =
      renderToolbar?.({
        distributionType: distributionType,
      }) ?? {};
    return {
      left: (
        <Space>
          <Condition
            visible={distributionType !== GoodsSkuDistributionType['分销']}
          >
            <LinkButton
              sceneType="add"
              authId={
                addGoodsAuthId[distributionType as keyof typeof addGoodsAuthId]
              }
              onClick={handleJumpAddGoods}
            >
              新增
            </LinkButton>
          </Condition>
          {left}
        </Space>
      ),
      right,
    };
  }, [distributionType, renderToolbar, handleJumpAddGoods]);

  const combineTab = useMemo(() => {
    return [
      GoodsSkuDistributionType.组合,
      GoodsSkuDistributionType.分销组合,
    ].includes(distributionType);
  }, [distributionType]);

  const distributionTab = useMemo(() => {
    return [GoodsSkuDistributionType.分销].includes(distributionType);
  }, [distributionType]);

  //判断是否是仅有自由或者仅有分销或者自有加分销
  const judgeIsOnlyOwnOrDistribution = useMemo(() => {
    if (!showSupplierSearchColumns) {
      return false;
    }

    if (
      distributionType === GoodsSkuDistributionType.商品 ||
      distributionType === GoodsSkuDistributionType.分销
    ) {
      return true;
    }
    return false;
  }, [distributionType, showSupplierSearchColumns]);

  const searchColumns = useMemo(() => {
    return getModalTableSearchColumns({
      isCombine: combineTab,
      showDistributionSearch: judgeIsOnlyOwnOrDistribution,
      activeKey:
        distributionType === GoodsSkuDistributionType.商品
          ? GoodsSkuDistributionType.商品
          : undefined,
    });
  }, [combineTab, distributionType, judgeIsOnlyOwnOrDistribution]);

  const handledHideColumns = useMemo(() => {
    const basicTableColumns = getModalTableColumns({
      combineTab,
      distributionTab,
      showGoodsNumInput,
      goodsNumFieldName,
      getCurrentGoodsNum,
      onGoodsNumChange,
    });

    return basicTableColumns.filter(
      (column) => !hideColumnKeys?.includes(column.key),
    );
  }, [
    combineTab,
    distributionTab,
    showGoodsNumInput,
    goodsNumFieldName,
    getCurrentGoodsNum,
    onGoodsNumChange,
    hideColumnKeys,
  ]);

  const requestParams: BasicGoodsListQueryParams = useMemo(() => {
    if (distributionType !== GoodsSkuDistributionType['分销组合']) {
      // 自有商品、自有组合、分销商品
      return {
        type: isCombine ? GoodsCombineType['组合'] : GoodsCombineType['普通'],
        distributionType: isCombine
          ? DistributionTypeEnum.Owned
          : Number(distributionType),
      };
    }
    return {
      distributionType: DistributionTypeEnum.Distribution,
      type: GoodsCombineType['组合'],
    };
  }, [distributionType, isCombine]);

  const showTree = useMemo(() => {
    return [
      GoodsSkuDistributionType['商品'],
      GoodsSkuDistributionType['组合'],
      GoodsSkuDistributionType['分销组合'],
    ].includes(distributionType);
  }, [distributionType]);

  useTabRefresh({
    refreshFunc: () => {
      addGoodsSkuRef.current?.reload();
    },
  });

  return (
    <SelectionModal
      ref={selectionModalRef}
      tableId={tableId}
      className={styles.modalRoot}
      title={title}
      bizTable={{
        globalTableId: 'goods_select' + distributionType,
        toolbar,
        table: {
          // NOTE:让不同tab的列配置不共享
          id: tableId + distributionType,
          tableRef: addGoodsSkuRef,
          columns: handledHideColumns,
          rowSelection: {
            type: selectionType,
            showSelectedCount: false,
            onChange: onRowSelectionChange,
          },
          columnsSetting: true,
          rowKey: tableRowKey,
        },
        requestConfig: {
          api: { url: basicGoodsPageSkuUrl },
          extraParams: {
            ...extraParams,
            ...extraTreeParams,
            ...requestParams,
          },
          beforeData: {
            beforeSearchData: (params) => {
              const newParams = { ...params };
              if (params?.goodsNo?.length) {
                // 查询商品编码时，精确匹配
                newParams.goodsNoVagueType = 0;
              }
              if (params?.isbns?.length) {
                // 查询ISBN时，精确匹配
                newParams.isbnsVagueType = 0;
              }

              return newParams;
            },
          },
        },
        search: {
          form,
          searchColumns,
          proportion: 2,
          style: { marginBottom: 0, padding: 0 },
        },
        treeProps: showTree
          ? {
              draggable: false,
              treeData,
              treeLoading: isLoading,
              showSearch: true,
              onClick: (_, node) => {
                setExtraTreeParams({ categoryId: node.key || -1 });
              },
              topContainerClassName: '!pt-xs',
            }
          : undefined,
      }}
      trigger={handleTrigger}
      panel={{ title: '已选商品', nameKey: panelNameKey }}
      slots={{ top: topSlot }}
      echoData={echoData}
      onCancel={onModalCancel}
      onModalCanClose={onModalCanClose}
      {...(valueType === 'select'
        ? { valueType, labelInValue, fieldNames, onOk }
        : { onOk: handleOk })}
      confirmLoading={confirmLoading}
      checkOnRow={checkOnRow}
      allowClear={allowClear}
      wrapperClassName={showTree ? 'h-[calc(100%-64px)]' : ''}
      limitSelectedProducts={limitSelectedProducts}
      clearSelectedRowsWhenPageSizeChange={clearSelectedRowsWhenPageSizeChange}
    />
  );
};
