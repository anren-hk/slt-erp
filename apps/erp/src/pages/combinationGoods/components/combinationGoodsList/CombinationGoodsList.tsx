import { useTabRefresh } from '@/hooks/useTabRefresh';
import {
  Button,
  DownOutlined,
  Dropdown,
  Flex,
  Form,
  Modal,
  Space,
  Typography,
  msgInfo,
  msgSuccess,
  type DropdownMenuProps,
  type TreeDataNodeWithParents,
} from '@slt/base-ui';
import { ERP_SUPPORT_PLATFORM_LIST, type CommonRecord } from '@slt/base-utils';
import {
  BatchDropdown,
  BizTable,
  CalculatePriceInputBasicPrice,
  CalculatePriceInputBasicPriceAll,
  ExportBusinessType,
  DropdownButton,
  type BizTableRef,
  SelectGoodsTagModal,
  type BaseGoodsTagDTO,
  type BatchOperationType,
  ImportButtonV2,
} from '@slt/biz-ui';
import {
  basicGoodsCombinationListQueryUrl,
  basicGoodsBatchUpdateTag,
  basicGoodsGoodsImport,
  basicGoodsBatchModifyGoodsName,
  type BasicBatchModifyGoodsNameParams,
  basicGoodsChangeConfigSyncQueryConfigByType,
  hubDockingERPPage,
} from '@slt/services';
import { useEventEmitter } from 'ahooks';
import { createStyles } from 'antd-style';
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type RefObject,
} from 'react';
import { ExpandedRowTable } from '../expandedRowTable/ExpandedRowTable';
import { useExpandedRowColumns } from '../expandedRowTable/useColumns';
import { useColumns } from './hooks/useColumns';
import { useCombinationGoodsToolbar } from './hooks/useCombinationGoodsToolbar';
import { useSearchColumns } from './hooks/useSearchColumns';
import { useExpandAllButton } from '@/hooks/useExpandAllButton';
import type { ExpandAllTableColumnType } from '../../type';
import { authIdsMap } from '@/constants/authIds';
import { useOpenTab } from '@/hooks/useOpenTab';
import { bossTaskExport } from '@slt/services';
import { useMutation, useQuery } from '@slt/net-query';
import { routerMap } from '@/router/routerMap';
import BatchUpdateBasicInfo from '../../components/batchUpdateBasicInfo';
import BatchUpdateFixedCost from '../../components/batchUpdateFixedCost';
import { EditPrice } from '@/pages/goodsInfo/goodsInfoList/EditPrice';
import { LevelDistributionPrice } from '@/pages/goodsInfo/goodsInfoList/LevelDistributionPrice';
import BatchImportImgModal from '@/pages/goodsInfo/goodsInfoList/BatchImportImgModal';
import { AddGoodsPrefixOrSuffixModal } from '@/components/biz/addGoodsPrefixOrSuffixModal/AddGoodsPrefixOrSuffixModal';
import { getAddGoodsNameFixConfigs } from '@/pages/goodsInfo/formConfig';
import { RelatedPackage } from '@/pages/goodsInfo/goodsInfoList/RelatedPackage';
import { CancelRelatedPackage } from '@/pages/goodsInfo/goodsInfoList/CancelRelatedPackage';
import { twMerge } from 'tailwind-merge';
import { useCombinationExportColumns } from './hooks/useExportColumns';
import { BatchSwitchAutoCalcModal } from '../../components/batchSwitchAutoCalcModal/BatchSwitchAutoCalcModal';
import {
  GoodsCombineType,
  DistributionTypeEnum,
  defaultEmptySelectMessage,
} from '@slt/utils';
import { CommodityPrice } from '@/pages/goodsStoreInfo/components/CommodityPrice';
import { cloneDeep, debounce } from 'lodash-es';
import {
  PickingUpErpGoods,
  SyncStoreProductImageModal,
  useFieldCustom,
} from '@/components/biz';
import { FieldCustomBusinessType } from '@slt/utils';
import { SelectedDimension } from '@/pages/goodsInfo/constants';
import { FieldEmptyForm } from '@/pages/goodsInfo/goodsInfoList/GoodsInfo';
import { BatchSyncFieldsInfoModal } from '@/pages/goodsStoreInfo/components/batchSyncFieldsInfoModal/BatchSyncFieldsInfoModal';
import { ProductType } from '@/components/biz/pickingUpErpGoods/PickingUpErpGoods';
import { AuthorizeStates } from '@/pages/externalSystemConnection/useColumns';

type Props = {
  tableId: string;
  activeKey: string;
  selectedNode: TreeDataNodeWithParents | undefined;
  goodsCode?: string;
};

export const CombinationGoodsList = (props: Props) => {
  const { tableId, activeKey, selectedNode, goodsCode } = props;
  const [hoveredRowId, setHoveredRowId] = useState<string>();
  const { openTab } = useOpenTab();
  const isFirstLoad = useRef(true);
  const { styles, cx } = useStyles();
  const searchParamsRef = useRef<CommonRecord>({});
  const [dataSource, setDataSource] = useState<CommonRecord[]>([]);
  const [form] = Form.useForm<CommonRecord>();
  const tableRef = useRef<BizTableRef<ExpandAllTableColumnType>>(null);
  const { mutate: batchUpdateGoodsTag } = useMutation(basicGoodsBatchUpdateTag);
  const { mutate: getGoodsSysConfigInfo } = useMutation(
    basicGoodsChangeConfigSyncQueryConfigByType,
  );
  const subTableReload = useEventEmitter();
  const distributionType = useMemo(() => {
    return activeKey === 'ownCombination'
      ? DistributionTypeEnum.Owned
      : DistributionTypeEnum.Distribution;
  }, [activeKey]);
  const {
    exportColumns: fieldCustomExportColumns,
    searchColumns: fieldCustomSearchColumns,
    columns: fieldCustomColumns,
    transformCustomFieldSearchParams,
    customerFieldData,
  } = useFieldCustom(FieldCustomBusinessType.商品, true);
  const exportColumns = useCombinationExportColumns(
    distributionType,
    fieldCustomExportColumns,
    customerFieldData,
  );
  const reloadTable = useCallback(() => {
    tableRef.current?.reload();
  }, []);

  const { expandAll, expandConfig, handleExpandedRowsChange } =
    useExpandAllButton({
      dataSource,
      rowKey: 'id',
    });

  useEffect(() => {
    if (goodsCode) {
      form.setFieldValue('combinationNoList', [goodsCode]);
    }
  }, [goodsCode, form]);

  useEffect(() => {
    if (tableId === activeKey) {
      if (isFirstLoad.current) {
        isFirstLoad.current = false;
      } else {
        reloadTable();
      }
    }
  }, [reloadTable, tableId, activeKey]);

  useTabRefresh({
    refreshFunc: () => {
      reloadTable();
    },
  });

  const { searchColumns } = useSearchColumns({
    tableId,
    fieldCustomSearchColumns,
    distributionType,
  });
  const { columns } = useColumns({
    reloadTable,
    tableId,
    tableRef,
    fieldCustomColumns,
    hoveredRowId,
    distributionType,
  });
  const { mutate: exportGoodsList } = useMutation(bossTaskExport);
  const {
    handleCombinationGoodsAdd,
    handleImportCombinationGoods,
    handleGetCombinationGoodsImportTemplateUrl,
    onBatchEnable,
    onBatchDisable,
    onBatchDelete,
    filedEmptyForm,
  } = useCombinationGoodsToolbar({ activeKey, selectedNode });

  const { columns: expandedRowColumns } = useExpandedRowColumns(activeKey);
  const comBinationGoodExportType = useMemo(() => {
    return activeKey === 'ownCombination'
      ? ExportBusinessType.组合商品自有组合商品导入修改
      : ExportBusinessType.组合商品分销组合商品导入修改;
  }, [activeKey]);

  const filterPriceTypes = useMemo(
    () => [
      CalculatePriceInputBasicPriceAll.分销价,
      CalculatePriceInputBasicPriceAll['1~5级分销价'],
    ],
    [],
  );
  const handleExportCheck = useCallback(async () => {
    const values = {
      ...searchParamsRef.current,
      pageSize: 200,
    };
    const params = {
      templateId: comBinationGoodExportType,
      fileName: ExportBusinessType[comBinationGoodExportType],
      queryCondition: values,
      userExportConfigs: exportColumns,
      // detailExportConfigs,
    };
    const res = await exportGoodsList(params);
    if (res.success) {
      openTab(routerMap.exportResult.route, {
        search: { businessType: comBinationGoodExportType },
      });
    }
  }, [
    exportGoodsList,
    openTab,
    comBinationGoodExportType,
    // expandedRowColumns,
    // columns,
    exportColumns,
    // tableId,
    getGoodsSysConfigInfo,
  ]);

  const onBeforeTriggerGoodsTag = useCallback(() => {
    const selectedKeys = tableRef?.current?.getSelectedRows().selectedRowKeys;
    if (!selectedKeys?.length) {
      msgInfo(defaultEmptySelectMessage);
      return false;
    }

    return true;
  }, [tableRef]);

  const onBatchUpdateGoodsTag = useCallback(
    async (tags: BaseGoodsTagDTO[], operation?: BatchOperationType) => {
      const selectRows =
        tableRef.current?.getSelectedRows()?.selectedRows || [];
      const goodsIdList: string[] = Array.from(
        new Set(selectRows.map((r) => r.id)),
      );

      const params = {
        goodsIdList,
        tagIdList: tags.map((r: BaseGoodsTagDTO) => r.value),
        operateType: operation === 'add' ? 1 : 2,
        type: GoodsCombineType.组合,
        distributionType: distributionType,
      };
      const res = await batchUpdateGoodsTag(params);
      if (res.success) {
        msgSuccess(`批量${operation === 'add' ? '添加' : '移除'}标签成功`);
        tableRef?.current?.reload();

        return true;
      }

      return false;
    },
    [tableRef, batchUpdateGoodsTag, distributionType],
  );

  const handleTransformGoodsFixData = useCallback(
    (data: BasicBatchModifyGoodsNameParams) => {
      const idKey = 'id';
      const selectedRows =
        tableRef.current?.getSelectedRows().selectedRows || [];
      if (!selectedRows || selectedRows.length === 0) {
        return;
      }

      const spuIdList = selectedRows
        .map((item) => item[idKey])
        .filter((item) => item !== undefined);
      return {
        ...data,
        spuIdList,
        type: GoodsCombineType.组合,
        distributionType: distributionType,
      };
    },
    [tableRef, distributionType],
  );

  const operationItems: DropdownMenuProps['items'] = useMemo(() => {
    return [
      {
        key: 'editBaeInfo',
        label: (
          <BatchUpdateBasicInfo tableRef={tableRef} activeKey={activeKey} />
        ),
        authId: authIdsMap.combinationGoods.batchUpdate,
      },
      {
        key: 'editCostPrice',
        label: (
          <BatchUpdateFixedCost tableRef={tableRef} activeKey={activeKey} />
        ),
        authId: authIdsMap.combinationGoods.batchUpdate,
      },
      {
        key: 'editBasicPrice',
        label: (
          <EditPrice
            authId={authIdsMap.combinationGoods.batchUpdate}
            title="基础分销价"
            type={SelectedDimension.按商品}
            modifyPriceType={CalculatePriceInputBasicPrice.基础分销价}
            basePrice={CalculatePriceInputBasicPrice.基础分销价}
            sceneType={GoodsCombineType.组合}
            filterPriceTypes={filterPriceTypes}
            distributionType={
              activeKey === 'ownCombination'
                ? DistributionTypeEnum.Owned
                : DistributionTypeEnum.Distribution
            }
            tableRef={tableRef}
          />
        ),
        authId: authIdsMap.combinationGoods.batchUpdate,
      },
      {
        key: 'editLevelPrice',
        label: (
          <LevelDistributionPrice
            tableRef={tableRef}
            authId={authIdsMap.combinationGoods.batchUpdate}
            sceneType={GoodsCombineType.组合}
            type={SelectedDimension.按商品}
            filterPriceTypes={filterPriceTypes}
            distributionType={
              activeKey === 'ownCombination'
                ? DistributionTypeEnum.Owned
                : DistributionTypeEnum.Distribution
            }
          />
        ),
        authId: authIdsMap.combinationGoods.batchUpdate,
      },
      {
        key: 'editStandardPrice',
        label: (
          <EditPrice
            authId="64"
            title="标准售价"
            sceneType={GoodsCombineType.组合}
            distributionType={distributionType}
            type={SelectedDimension.按商品}
            filterPriceTypes={filterPriceTypes}
            modifyPriceType={CalculatePriceInputBasicPrice.标准售价}
            basePrice={CalculatePriceInputBasicPrice.标准售价}
            tableRef={tableRef}
          />
        ),
        authId: authIdsMap.combinationGoods.batchUpdate,
      },
      {
        key: 'editLowestPrice',
        label: (
          <EditPrice
            authId={authIdsMap.combinationGoods.batchUpdate}
            title="最低售价"
            modifyPriceType={CalculatePriceInputBasicPrice.最低售价}
            basePrice={CalculatePriceInputBasicPrice.最低售价}
            filterPriceTypes={filterPriceTypes}
            type={SelectedDimension.按商品}
            tableRef={tableRef}
            sceneType={GoodsCombineType.组合}
            distributionType={distributionType}
          />
        ),
        authId: authIdsMap.combinationGoods.batchUpdate,
      },
      {
        key: 'updateGoodsTag',
        label: (
          <SelectGoodsTagModal
            title="设置组合商品标签"
            scene="batch"
            trigger={<Typography.Text>修改组合标签</Typography.Text>}
            onBeforeTrigger={onBeforeTriggerGoodsTag}
            onOk={onBatchUpdateGoodsTag}
          />
        ),
        authId: authIdsMap.combinationGoods.batchUpdate,
      },
      {
        key: 'batchImportImg',
        label: (
          <BatchImportImgModal
            authId="64"
            pageType="goods"
            importApi={basicGoodsGoodsImport}
            title="批量导入组合商品图片"
            sceneType={GoodsCombineType.组合}
            distributionType={distributionType}
          />
        ),
        authId: authIdsMap.combinationGoods.batchUpdate,
      },
      {
        key: 'addGoodsFix',
        label: (
          <AddGoodsPrefixOrSuffixModal
            title="批量添加组合商品名称前后缀"
            triggerText="添加组合商品名称前后缀"
            formItemList={getAddGoodsNameFixConfigs()}
            tableRef={tableRef}
            request={basicGoodsBatchModifyGoodsName}
            transformData={handleTransformGoodsFixData}
            initialValues={{ modifyType: 1 }}
            goodsType={GoodsCombineType.组合}
          />
        ),
        authId: authIdsMap.combinationGoods.batchUpdate,
      },
      ...(distributionType === DistributionTypeEnum.Owned
        ? [
            {
              key: 'syncStoreInfo',
              label: (
                <BatchSyncFieldsInfoModal
                  tableRef={
                    tableRef as unknown as RefObject<BizTableRef<CommonRecord>>
                  }
                  goodsType="自有组合"
                  goodsIdKey="id"
                />
              ),
              authId: authIdsMap.combinationGoods.batchUpdate,
            },
          ]
        : []),
      {
        key: 'syncStoreProductImage',
        label: (
          <SyncStoreProductImageModal
            descriptionContent={
              <>
                <Typography.Text>
                  组合商品根据组合编码会优先匹配店铺商品商品编码，如果没有匹配到店铺商品编码，则会继续匹配店铺规格编码
                </Typography.Text>
              </>
            }
            isShowPicInfo={['mainPic', 'detailPic']}
            tableRef={tableRef}
            authId={authIdsMap.combinationGoods.batchUpdate}
            type={GoodsCombineType.组合}
          />
        ),
        authId: authIdsMap.combinationGoods.batchUpdate,
      },
      {
        key: 'batchSwitchAutoCalc',
        label: (
          <BatchSwitchAutoCalcModal tableRef={tableRef} activeKey={activeKey} />
        ),
        authId: authIdsMap.combinationGoods.batchUpdate,
      },
    ];
  }, [tableRef, onBatchUpdateGoodsTag, handleTransformGoodsFixData, activeKey]);
  const relationPackageItems: DropdownMenuProps['items'] = useMemo(() => {
    return [
      {
        key: 'relatedPackage',
        authId: authIdsMap.combinationGoods.batchUpdate,
        label: (
          <RelatedPackage
            trigger={<Typography.Text>批量关联素材包</Typography.Text>}
            tableRef={tableRef}
            goodsType={GoodsCombineType.组合}
            rowKey="id"
          />
        ),
      },
      {
        key: 'cancelRelatedPackage',
        authId: authIdsMap.combinationGoods.batchUpdate,
        label: (
          <CancelRelatedPackage
            trigger={<Typography.Text>批量取消关联</Typography.Text>}
            goodsType={GoodsCombineType.组合}
            tableRef={tableRef}
            rowKey="id"
          />
        ),
      },
    ];
  }, [tableRef]);

  const { data: erpData } = useQuery(hubDockingERPPage());

  const jstItem = useMemo(() => {
    if (erpData?.list?.length) {
      return erpData.list.find((item) =>
        ERP_SUPPORT_PLATFORM_LIST.includes(item.erpName),
      );
    }
    return null;
  }, [erpData]);

  const leftToolbar = useMemo(() => {
    return (
      <Space>
        {distributionType === DistributionTypeEnum.Owned ? (
          <Dropdown.Button
            type="primary"
            className={styles.dropdown}
            menu={{
              items: [
                {
                  label: (
                    <PickingUpErpGoods
                      trigger={<Typography.Link>抓取ERP商品</Typography.Link>}
                      onBeforeTriggerHandle={() => {
                        if (
                          jstItem?.authorizeStatus !== AuthorizeStates.已授权
                        ) {
                          Modal.confirm({
                            title: '温馨提示',
                            okText: '前往新增或授权',
                            closable: true,
                            content: (
                              <Flex gap={10} vertical>
                                <Typography.Text>
                                  暂无已授权的三方ERP，请先完成对接或授权!
                                </Typography.Text>
                                <Typography.Text>
                                  注:目前系统仅支持【
                                  {ERP_SUPPORT_PLATFORM_LIST.join(',')}】
                                </Typography.Text>
                              </Flex>
                            ),
                            onOk: () => {
                              setTimeout(() => {
                                openTab(
                                  routerMap.externalSystemConnection.route,
                                );
                              }, 500);
                            },
                          });
                          return false;
                        }
                        return true;
                      }}
                      dockingId={jstItem?.id || ''}
                      goodsType={ProductType.组合品}
                    />
                  ),
                  key: 'batchDown',
                  authId: authIdsMap.externalSystemConnection.captureProducts,
                },
              ],
            }}
            icon={<DownOutlined />}
            buttonAuthId={authIdsMap.goodsInfo.add}
            onClick={handleCombinationGoodsAdd}
          >
            新增
          </Dropdown.Button>
        ) : (
          <Button
            type="primary"
            authId="792"
            onClick={handleCombinationGoodsAdd}
          >
            新增
          </Button>
        )}
        <ImportButtonV2
          items={[
            {
              key: 'addImport',
              label: '导入新增',
              authId: authIdsMap.combinationGoods.batchImport,
              title: '导入新增组合商品',
              desc: [
                {
                  text: '组合编码不允许重复；也不允许与商品编码重复',
                  isImportant: true,
                },
                {
                  text: '分摊比例=单行明细金额/总明细金额合计；无金额时，以填写为准',
                },
                {
                  text:
                    activeKey === 'ownCombination'
                      ? '导入时按规格编码匹配商品'
                      : '导入时按规格编码+供应商匹配商品；匹配到多个时组合商品导入失败需手工处理',
                },
              ],
              onDownloadTemplate: handleGetCombinationGoodsImportTemplateUrl,
              onOk: (file, cb) => handleImportCombinationGoods(file, cb, false),
            },
            {
              key: 'editImport',
              label: '导入修改',
              authId: authIdsMap.combinationGoods.batchUpdate,
              title:
                activeKey === 'ownCombination'
                  ? '导入修改组合商品'
                  : '导入修改分销组合',
              downloadRightWrapCustomizeElement: (
                <FieldEmptyForm
                  formId="combinationGoodsEditImportForm"
                  formInstance={filedEmptyForm}
                  tips="支持更新为空的字段包括：选品市场分类、商家自建分类、组合条码、定价、固定成本价、组合标签、重量、标准售价、最低售价、基础分销价、1级分销价、2级分销价、3级分销价、4级分销价、5级分销价、宝贝链接抓图、主图URL、详情图URL"
                />
              ),

              onCancel: () => {
                filedEmptyForm.resetFields();
              },
              desc: [
                {
                  text: '组合编码必填，如果需要修改组合明细，则会根据模板中现有的明细进行覆盖更新',
                  isImportant: true,
                },
                {
                  text: '下载模板时将默认导出当前列表查询出的商品信息;若未做查询则导出全部商品',
                },
                {
                  text: '为空的字段，导入修改后不会更新原有字段值',
                },
                {
                  text: '有值的字段，导入修改后会更新',
                },
              ],
              onDownloadTemplate: handleExportCheck,
              onOk: (file, cb) => handleImportCombinationGoods(file, cb, true),
            },
          ]}
        />
        <BatchDropdown
          tableRef={tableRef}
          reload={reloadTable}
          enableProps={{
            batchResult: true,
            tableId: 'goodsInfoListEnable',
            onConfirm: onBatchEnable,
            authId: '796',
          }}
          disableProps={{
            batchResult: true,
            tableId: 'goodsInfoListDisable',
            onConfirm: onBatchDisable,
            authId: '795',
          }}
          deleteProps={{
            batchResult: true,
            tableId: 'goodsInfoListDelete',
            authId: '794',
            getTableColumns: () => [
              {
                title: '商品编码',
                dataIndex: 'code',
                key: 'code',
              },
              {
                title: '商品名称',
                dataIndex: 'name',
                key: 'name',
                width: 80,
              },
              {
                title: '失败原因',
                dataIndex: 'failureReason',
                key: 'failureReason',
              },
            ],
            copyKey: 'code',
            onConfirm: onBatchDelete,
          }}
          customItems={{
            before: operationItems,
          }}
        />
        {distributionType === DistributionTypeEnum.Owned ? (
          <CommodityPrice
            authId={authIdsMap.combinationGoods.distributionPriceControl}
            tableRef={tableRef}
            goodsIdFiledName="id"
          />
        ) : (
          <></>
        )}
        <DropdownButton
          buttonText="批量关联素材包"
          overlayClassName={twMerge(styles.dropdown, 'ant-row-clickRowNotSave')}
          key="relationPackage"
          menu={{ items: relationPackageItems }}
        />
      </Space>
    );
  }, [
    jstItem,
    handleCombinationGoodsAdd,
    activeKey,
    handleGetCombinationGoodsImportTemplateUrl,
    handleImportCombinationGoods,
    reloadTable,
    onBatchEnable,
    onBatchDisable,
    onBatchDelete,
    distributionType,
  ]);

  const expandedRowRender = useCallback(
    (
      record: ExpandAllTableColumnType,
      index: number,
      indent: number,
      expanded: boolean,
    ) => {
      if (!expanded) {
        return null;
      }

      // 统一使用 ExpandedRowTable 组件
      // 展开全部模式：传入 initialData
      // 单行展开模式：不传 initialData，组件内部会请求数据
      return (
        <div className={cx(styles.expandedTableWrapper, 'p-4')}>
          <ExpandedRowTable
            key={record.id}
            activeKey={activeKey}
            record={record}
            columns={expandedRowColumns}
            expanded={expanded}
            subTableReload={subTableReload}
            initialData={record?.combinationDetailVOList}
          />
        </div>
      );
    },
    [
      expandedRowColumns,
      activeKey,
      subTableReload,
      cx,
      styles.expandedTableWrapper,
    ],
  );
  const onRowMouseEnter = useCallback(
    debounce((id: string) => {
      setHoveredRowId(id);
    }, 60),
    [],
  );

  return (
    <BizTable
      isTableFullScreen={false}
      requestConfig={{
        api: {
          url: basicGoodsCombinationListQueryUrl,
        },
        extraParams: {
          distributionType: tableId === 'ownCombination' ? 1 : 2,
          categoryId: selectedNode?.key,
          // expandAll,
        },
        onBeforeRequest: (params) => {
          searchParamsRef.current = params;
        },
        beforeData: {
          beforeListData(data) {
            setDataSource(data);
            return data;
          },
          beforeSearchData: (data) => {
            const { bookCategoryId } = data;
            const newData = cloneDeep(data);
            if (
              bookCategoryId &&
              typeof bookCategoryId !== 'string' &&
              (bookCategoryId as CommonRecord)?.key
            ) {
              newData.bookCategoryId = (bookCategoryId as CommonRecord)
                .key as string;
            }

            const newParams = transformCustomFieldSearchParams(newData);

            return newParams;
          },
        },
      }}
      exportConfig={{
        businessType:
          activeKey === 'ownCombination'
            ? ExportBusinessType.组合商品自有组合商品导出
            : ExportBusinessType.组合商品分销组合商品导出,
        authId: '2197',
        relatedTable: {
          id: 'combinationGoods-subTable',
          columns: expandedRowColumns,
        },
      }}
      table={{
        id: `${tableId}-${distributionType}`,
        tableRef,
        columns,
        rowKey: 'id',
        rowSelection: {
          type: 'checkbox',
          fixed: 'left',
        },
        wrapperClassName: 'px-[12px]',
        expandable: {
          expandedRowRender,
          ...expandConfig,
          expandedRowClassName: styles.expandedTableWrapper,
        },
        onRow: (record) => {
          return {
            onMouseEnter: () => onRowMouseEnter(record.id),
          };
        },
      }}
      search={{
        form,
        initialValues: {
          combinationNoList: goodsCode ? [goodsCode] : [],
          enable: 1,
        },
        enableQuerySettings: true,
        searchColumns,
        className: 'px-[8px]',
      }}
      onPageSizeChange={() => {
        handleExpandedRowsChange([]);
      }}
      toolbar={{
        left: leftToolbar,
      }}
    />
  );
};

const useStyles = createStyles(({ css, token }) => ({
  dropdown: css`
    .ant-dropdown-menu-item {
      padding: 0 !important;

      .ant-dropdown-menu-title-content {
        display: flex;
      }

      .ant-typography {
        padding: 5px 12px;
        width: 100%;
      }
    }
  `,
  expandedTableWrapper: css`
    /* 完全重置表格布局 */
    .ant-table-expanded-row-fixed {
      background-color: white;
      padding: 8px 12px;
    }
    .ant-table {
      margin-block: 0 !important;
      margin-inline: 0 !important;
      table-layout: fixed !important;
      position: relative;
      padding-left: 80px;
      .ant-table-container {
        .ant-table-content {
          /* 重置表格内容区域 */
          table {
            table-layout: fixed !important;
            width: 100% !important;
          }

          .ant-table-thead {
            tr {
              display: table-row !important;
              width: 100% !important;

              th {
                display: table-cell !important;
              }
            }
          }

          .ant-table-tbody {
            display: table-row-group !important;
            tr {
              td {
                display: table-cell !important;
                padding: 4px 8px !important;
              }
            }
          }
        }
      }
    }
  `,
}));
