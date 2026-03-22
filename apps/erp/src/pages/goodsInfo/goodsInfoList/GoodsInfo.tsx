import { noAuthMessage } from '@/constants/messageText';
import { useOpenTab } from '@/hooks/useOpenTab';
import { useTabRefresh } from '@/hooks/useTabRefresh';
import { BatchSyncFieldsInfoModal } from '@/pages/goodsStoreInfo/components/batchSyncFieldsInfoModal/BatchSyncFieldsInfoModal';
import { useOpenTaxRate, useUserInfo } from '@/store/system';
import {
  Button,
  CaretDownOutlined,
  Condition,
  DownOutlined,
  Dropdown,
  Flex,
  Form,
  InboxOutlined,
  Modal,
  msgError,
  msgInfo,
  msgSuccess,
  msgWarn,
  PlusOutlined,
  Radio,
  Space,
  SysTooltip,
  Tree,
  Typography,
  useAuthProps,
  VerticalSplitPane,
  type DropdownMenuProps,
  type FormInstance,
  type IUploadFile,
  type MenuProps,
  type TreeDataNodeWithParents,
} from '@slt/base-ui';
import { ERP_SUPPORT_PLATFORM_LIST, type CommonRecord } from '@slt/base-utils';
import type {
  BizTableRef,
  QueryFormListItem,
  BaseGoodsTagDTO,
  BatchOperationType,
} from '@slt/biz-ui';
import {
  BatchDropdown,
  BizTable,
  CalculatePriceInputBasicPrice,
  DropdownButton,
  ExportBusinessType,
  ImportBusinessType,
  ImportButton,
  ImportButtonV2,
  SelectGoodsTagModal,
} from '@slt/biz-ui';
import { net } from '@slt/net';
import { useMutation, useQuery } from '@slt/net-query';
import {
  basicGoodsBatchModifyBaseData,
  basicGoodsBatchModifyGoodsName,
  basicGoodsBatchUpdateTag,
  basicGoodsCloseSyncStock,
  basicGoodsGoodsImport,
  basicGoodsImportEditTemplateDownload,
  basicGoodsMultiSupplierImport,
  basicGoodsOpenSyncStock,
  basicGoodsPageSkuUrlV2,
  basicGoodsPageSpuUrlV2,
  basicGoodsUpdateSingleRowGoodsInfo,
  bossTaskExport,
  goodsBatchDisableSku,
  goodsBatchDisableSpu,
  goodsBatchEnableSku,
  goodsBatchEnableSpu,
  goodsTotalDataService,
  hubDockingERPPage,
  type BasicBatchModifyGoodsNameParams,
  type BasicGoodsPageCommonParams,
  type BasicGoodsPageSkuDTO,
  type BasicGoodsTotalDataParams,
  type BasicModifyBaseInfoParams,
  type BatchOperationResultVO,
} from '@slt/services';
import {
  DEFAULT_AMOUNT,
  defaultEmptySelectMessage,
  FieldCustomBusinessType,
  GoodsCombineType,
  DEFAULT_COUNT,
  UserType,
  windowOpen,
  type RawValue,
} from '@slt/utils';
import { createStyles } from 'antd-style';
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type RefObject,
} from 'react';
import { routerMap } from '../../../router/routerMap';
import {
  SelectedDimension,
  SelectedDimensionValue,
  getUserExportConfigs,
} from '../constants';
import { useColumns } from './useColumns';

import { AddGoodsPrefixOrSuffixModal } from '@/components/biz/addGoodsPrefixOrSuffixModal/AddGoodsPrefixOrSuffixModal';
import {
  EditBaseInfoModal,
  type EditBaseInfoModalFormFields,
} from '@/components/biz/editBaseInfoModal/EditBaseInfoModal';
import { authIdsMap } from '@/constants/authIds';
import { useGoodsCategoryTreeData } from '@/hooks/bizHooks/useGoodsCategoryTreeData';
import { useRequest } from 'ahooks';
import { cloneDeep, debounce, isNil } from 'lodash-es';
import { useWindowSize } from 'usehooks-ts';
import {
  getAddGoodsNameFixConfigs,
  getEditBaseInfoConfigs,
} from '../formConfig';
import BatchImportImgModal from './BatchImportImgModal';
import { CancelRelatedPackage } from './CancelRelatedPackage';
import { EditGoodsBrandModal } from './EditGoodsBrandModal';
import { EditPrice } from './EditPrice';
import { LevelDistributionPrice } from './LevelDistributionPrice';
import { RelatedPackage } from './RelatedPackage';
import { twMerge } from 'tailwind-merge';
import { EditPressModal } from './EditPress';
import { CategoryTreeTypeEnum } from '@/constants/common';
import { CommodityPrice } from '@/pages/goodsStoreInfo/components/CommodityPrice';
import {
  SyncStoreProductImageModal,
  useFieldCustom,
  CustomFormulaModal,
  PickingUpErpGoods,
} from '@/components/biz';
import { PushToCloudWarehouse } from './PushToCloudWarehouse';
import { ProductType } from '@/components/biz/pickingUpErpGoods/PickingUpErpGoods';
import { AuthorizeStates } from '@/pages/externalSystemConnection/useColumns';

const MAX_CUSTOM_FORMULA_COUNT = 10;

export const FieldEmptyForm = ({
  formId = '',
  formInstance,
  tips = '',
}: {
  formId: string;
  formInstance: FormInstance;
  tips: string;
}) => {
  return (
    <Flex>
      <Form
        id={formId}
        className="w-full"
        enableUnsavedWarning={false}
        autoFocusField={false}
        form={formInstance}
        initialValues={{
          filedEmpty: 1,
        }}
      >
        <Form.Item label="字段内容为空时：" name="filedEmpty">
          <Radio.Group
            options={[
              {
                label: '过滤，不更新',
                value: 1,
              },
              {
                label: (
                  <Flex>
                    <Typography.Text>覆盖更新</Typography.Text>
                    <SysTooltip
                      title={
                        <Typography.Text className="text-white">
                          {tips}
                        </Typography.Text>
                      }
                    />
                  </Flex>
                ),
                value: 2,
              },
            ]}
          />
        </Form.Item>
      </Form>
    </Flex>
  );
};

const GoodsInfo = () => {
  const [summaryData, setSummaryData] = useState<CommonRecord>({});
  const [searchData, setSearchData] = useState<BasicGoodsPageCommonParams>();
  const [hoveredRowId, setHoveredRowId] = useState<string>();
  const searchParamsRef = useRef<CommonRecord>({});
  const { styles } = useStyles();
  const { hasAuth: hasViewFixedCostPriceAuth } = useAuthProps({
    authId: '2359',
  });

  const [visualAngle, setVisualAngle] = useState<'base' | 'inventory'>('base');

  const { mutate: exportGoodsList } = useMutation(bossTaskExport);
  const { runAsync: mutateGoodsTotalData } = useRequest(
    (data: BasicGoodsTotalDataParams) => net.fetch(goodsTotalDataService(data)),
    {
      manual: true,
    },
  );
  const { mutate: basicGoodsImportEditTemplateDownloadMutate } = useMutation(
    basicGoodsImportEditTemplateDownload,
  );
  const { mutate: batchUpdateGoodsTag } = useMutation(basicGoodsBatchUpdateTag);
  const { mutate: basicGoodsUpdateSingleRowGoodsInfoMutate } = useMutation(
    basicGoodsUpdateSingleRowGoodsInfo,
  );

  const { mutate: basicGoodsMultiSupplierImportMutate } = useMutation(
    basicGoodsMultiSupplierImport,
  );

  const { hasAuth: hasGoodsConfigAuth } = useAuthProps({ authId: '2116' });

  const { exportColumns, transformCustomFieldSearchParams } = useFieldCustom(
    FieldCustomBusinessType.商品,
  );

  const treeRef = useRef<{
    setCurrentSelectNodes: (nodes?: TreeDataNodeWithParents[]) => void;
  }>(null);

  const {
    treeData,
    selectedNode,
    treeLoading,
    onTreeNodeChange,
    onTreeSortChange,
    onTreeNodeAdd,
    onSelectTreeNode,
  } = useGoodsCategoryTreeData({
    treeRef,
    type: CategoryTreeTypeEnum.Goods,
  });

  const userInfo = useUserInfo();
  const openTaxRate = useOpenTaxRate();

  const { openTab } = useOpenTab();

  const { height: windowHeight = 0 } = useWindowSize();

  const gotoDraft = useCallback(() => {
    openTab(routerMap.goodsInfoDraft.route);
  }, [openTab]);

  const {
    columns,
    searchColumns,
    selectedDimension,
    tableRef,
    customFormulaColumns,
    onDelete,
    reloadTable,
    reloadCustomFormulaColumns,
  } = useColumns({
    visualAngle,
    hoveredRowId,
    openTaxRate,
  });

  const isGoodsDimension = useMemo(
    () => selectedDimension === SelectedDimension.按商品,
    [selectedDimension],
  );

  const exportQueryType = useMemo(() => {
    return isGoodsDimension ? 0 : 1;
  }, [isGoodsDimension]);

  useTabRefresh({
    refreshFunc: () => {
      reloadTable();
    },
  });

  const onBatchDelete = useCallback(
    async (ids: RawValue[]) => {
      return await onDelete(ids as string[]);
    },
    [onDelete],
  );

  const onBatchDisable = useCallback(
    async (
      ids: RawValue[],
      _rows: any,
      _selectedRowKeys: any,
      extraParams?: CommonRecord,
    ) => {
      if (isGoodsDimension) {
        return await net.fetch(
          goodsBatchDisableSpu({
            ids: ids.join(','),
            continueFlag: extraParams?.continueFlag ? true : undefined,
          }),
        );
      } else {
        return await net.fetch(goodsBatchDisableSku(ids.join(',')));
      }
    },
    [isGoodsDimension],
  );

  const onBatchEnable = useCallback(
    async (ids: RawValue[]) => {
      if (isGoodsDimension) {
        return await net.fetch(goodsBatchEnableSpu(ids.join(',')));
      } else {
        return await net.fetch(goodsBatchEnableSku(ids.join(',')));
      }
    },
    [isGoodsDimension],
  );

  const onClickToCreate = useCallback(() => {
    openTab(routerMap.goodsInfoAdd.route, {
      search:
        selectedNode?.key &&
        selectedNode?.key !== '-1' &&
        selectedNode?.key !== '-2'
          ? {
              categoryId: selectedNode?.key,
              categoryName: selectedNode?.title,
            }
          : undefined,
    });
  }, [openTab, selectedNode?.key, selectedNode?.title]);

  const handleDropdownClick = useCallback<NonNullable<MenuProps['onClick']>>(
    ({ key }) => {
      // 判断是否有勾选，为勾选message提示
      const selectedRows =
        tableRef.current?.getSelectedRows()?.selectedRows ?? [];
      if (selectedRows.length === 0) {
        msgInfo('请先勾选数据');
        return;
      }

      const text = key === 'enableStockSync' ? '开启' : '关闭';

      Modal.confirm({
        title: `${text}库存同步`,
        content: `确认${text}库存同步吗？${text}后库存数量将${key === 'disableStockSync' ? '不会' : ''}同步到线上平台`,
        onOk: async () => {
          // 处理开启或关闭库存同步的逻辑
          const api =
            key === 'enableStockSync'
              ? basicGoodsOpenSyncStock
              : basicGoodsCloseSyncStock;
          const res = await net.fetch(
            api({ skuIdList: selectedRows.map((row) => row.id) }),
          );
          if (res.success) {
            msgSuccess(`${text}库存同步成功`);
            reloadTable();
          }
        },
      });
      // 勾选则调用相关接口
    },
    [reloadTable, tableRef],
  );

  const handleImportGoodsList = useCallback(
    async (
      fileInfo: IUploadFile | undefined,
      cb?: () => void,
      isImportEdit?: boolean,
    ) => {
      if (fileInfo) {
        const { filedEmpty } = filedEmptyForm.getFieldsValue();

        const { url, size, name } = fileInfo;
        const res = await net.fetch(
          basicGoodsGoodsImport({
            fileName: name,
            fileUrl: url,
            fileSize: size,
            fileType: isImportEdit ? 2 : 1,
            ...(isImportEdit
              ? { importNullDataFilterOrCover: filedEmpty }
              : {}),
          }),
        );
        if (res.success) {
          cb?.();
          msgSuccess('操作成功');
          openTab(routerMap.importResult.route, {
            search: {
              businessType: isImportEdit
                ? ImportBusinessType.商品导入修改
                : ImportBusinessType.商品导入新增,
            },
          });
        }
      }
    },
    [openTab],
  );

  const onBatchUpdateGoodsTag = useCallback(
    async (tags: BaseGoodsTagDTO[], operation?: BatchOperationType) => {
      const selectRows =
        tableRef.current?.getSelectedRows()?.selectedRows || [];
      // NOTE：代码优化，避免每次循环都判断
      const key = isGoodsDimension ? 'id' : 'goodsId';
      const goodsIdList: string[] = Array.from(
        new Set(selectRows.map((r) => r[key])),
      );

      const params = {
        goodsIdList,
        tagIdList: tags.map((r) => r.value),
        operateType: operation === 'add' ? 1 : 2, // 1-追加, 2-覆盖
      };
      const res = await batchUpdateGoodsTag(params);

      if (res.success) {
        msgSuccess(`批量${operation === 'add' ? '添加' : '移除'}标签成功`);
        tableRef?.current?.reload();
        return true;
      }
      return false;
    },
    [tableRef, isGoodsDimension, batchUpdateGoodsTag],
  );

  const onBeforeTriggerGoodsTag = useCallback(() => {
    const selectedKeys = tableRef?.current?.getSelectedRows().selectedRowKeys;
    if (!selectedKeys?.length) {
      msgInfo(defaultEmptySelectMessage);
      return false;
    }

    return true;
  }, [tableRef]);

  const handleTransformBaseInfoData = useCallback(
    (data: EditBaseInfoModalFormFields) => {
      const idKey =
        selectedDimension === SelectedDimension['按规格'] ? 'goodsId' : 'id';
      const selectedRows =
        tableRef.current?.getSelectedRows().selectedRows || [];
      if (!selectedRows || selectedRows.length === 0) {
        return;
      }

      const { categoryCode, bookCategoryId, taxRate, goodsRemarks } = data;
      const spuIdList = selectedRows
        .map((item) => item[idKey])
        .filter((item) => item !== undefined);
      const params: BasicModifyBaseInfoParams = {
        spuIdList,
        categoryCode: categoryCode?.value,
        bookCategoryId: bookCategoryId?.key,
        goodsRemarks,
      };
      if (openTaxRate) {
        // 开启管税
        params.taxRate = taxRate;
      }

      return params;
    },
    [tableRef, selectedDimension, openTaxRate],
  );

  const handleTransformGoodsFixData = useCallback(
    (data: BasicBatchModifyGoodsNameParams) => {
      const idKey =
        selectedDimension === SelectedDimension['按规格'] ? 'goodsId' : 'id';
      const selectedRows =
        (tableRef.current?.getSelectedRows()
          .selectedRows as BasicGoodsPageSkuDTO[]) || [];
      if (!selectedRows || selectedRows.length === 0) {
        return;
      }

      const spuIdList = selectedRows
        .map((item) => item[idKey])
        .filter((item) => item !== undefined);
      return {
        ...data,
        spuIdList,
      };
    },
    [tableRef, selectedDimension],
  );

  const relationPackageItems: DropdownMenuProps['items'] = useMemo(() => {
    return [
      {
        key: 'relatedPackage',
        authId: '2101',
        label: (
          <RelatedPackage
            trigger={<Typography.Text>批量关联素材包</Typography.Text>}
            tableRef={tableRef}
            rowKey={isGoodsDimension ? 'id' : 'goodsId'}
          />
        ),
      },
      {
        key: 'cancelRelatedPackage',
        authId: '2101',
        label: (
          <CancelRelatedPackage
            trigger={<Typography.Text>批量取消关联</Typography.Text>}
            tableRef={tableRef}
            rowKey={isGoodsDimension ? 'id' : 'goodsId'}
          />
        ),
      },
    ];
  }, [tableRef, isGoodsDimension]);

  const productUpdateItems: DropdownMenuProps['items'] = useMemo(() => {
    return [
      {
        key: 'relatedPackage',
        authId: '2162',
        label: (
          <Typography.Text
            onClick={() => openTab(routerMap.standardProductUpdate.route)}
          >
            标品更新
          </Typography.Text>
        ),
      },
      {
        key: 'cancelRelatedPackage',
        authId: '2162',
        label: (
          <Typography.Text
            onClick={() => openTab(routerMap.standardProductReference.route)}
          >
            标品引用
          </Typography.Text>
        ),
      },
    ];
  }, [openTab]);

  const operationItems: DropdownMenuProps['items'] = useMemo(() => {
    return [
      {
        key: 'editBaeInfo',
        label: (
          <EditBaseInfoModal
            formItemList={getEditBaseInfoConfigs({ openTaxRate })}
            tableRef={tableRef}
            request={basicGoodsBatchModifyBaseData}
            transformData={handleTransformBaseInfoData}
          />
        ),
        authId: '64',
      },
      {
        key: 'editBasicPrice',
        label: (
          <EditPrice
            authId="64"
            title="基础分销价"
            modifyPriceType={CalculatePriceInputBasicPrice.基础分销价}
            basePrice={CalculatePriceInputBasicPrice.基础分销价}
            filterPriceTypes={[CalculatePriceInputBasicPrice.分销价]}
            type={selectedDimension}
            tableRef={tableRef}
          />
        ),
        authId: '64',
      },
      {
        key: 'editLevelPrice',
        label: (
          <LevelDistributionPrice
            tableRef={tableRef}
            authId="64"
            type={selectedDimension}
            filterPriceTypes={[CalculatePriceInputBasicPrice.分销价]}
          />
        ),
        authId: '64',
      },
      {
        key: 'editStandardPrice',
        label: (
          <EditPrice
            authId="64"
            title="标准售价"
            modifyPriceType={CalculatePriceInputBasicPrice.标准售价}
            basePrice={CalculatePriceInputBasicPrice.标准售价}
            type={selectedDimension}
            filterPriceTypes={[CalculatePriceInputBasicPrice.分销价]}
            tableRef={tableRef}
          />
        ),
        authId: '64',
      },
      {
        key: 'editLowestPrice',
        label: (
          <EditPrice
            authId="64"
            title="最低售价"
            modifyPriceType={CalculatePriceInputBasicPrice.最低售价}
            basePrice={CalculatePriceInputBasicPrice.最低售价}
            filterPriceTypes={[CalculatePriceInputBasicPrice.分销价]}
            type={selectedDimension}
            tableRef={tableRef}
          />
        ),
        authId: '64',
      },
      {
        key: 'editCostPrice',
        label: (
          <EditPrice
            authId="64"
            isGoodsDimension={isGoodsDimension}
            title="固定成本价"
            modifyPriceType={CalculatePriceInputBasicPrice.成本价}
            priceType={CalculatePriceInputBasicPrice.成本价}
            basePrice={CalculatePriceInputBasicPrice.定价}
            filterPriceTypes={[
              CalculatePriceInputBasicPrice.基础分销价,
              CalculatePriceInputBasicPrice.标准售价,
              CalculatePriceInputBasicPrice.最低售价,
              CalculatePriceInputBasicPrice.分销价,
            ]}
            inputPricePrecision={4}
            type={selectedDimension}
            tableRef={tableRef}
          />
        ),
        authId: '64',
      },
      {
        key: 'updateGoodsTag',
        label: (
          <SelectGoodsTagModal
            title="设置商品标签"
            scene="batch"
            trigger={<Typography.Text>修改商品标签</Typography.Text>}
            onBeforeTrigger={onBeforeTriggerGoodsTag}
            onOk={onBatchUpdateGoodsTag}
          />
        ),
        authId: '64',
      },
      {
        key: 'editGoodsBrand',
        label: (
          <EditGoodsBrandModal tableRef={tableRef} type={selectedDimension} />
        ),
        authId: '64',
      },
      {
        key: 'editPress',
        label: (
          <EditPressModal
            tableRef={tableRef}
            isGoodsDimension={isGoodsDimension}
          />
        ),
        authId: '64',
      },
      {
        key: 'batchImportImg',
        label: (
          <BatchImportImgModal
            authId="64"
            pageType="goods"
            importApi={basicGoodsGoodsImport}
          />
        ),
        authId: '64',
      },
      {
        key: 'addGoodsFix',
        label: (
          <AddGoodsPrefixOrSuffixModal
            formItemList={getAddGoodsNameFixConfigs()}
            tableRef={tableRef}
            request={basicGoodsBatchModifyGoodsName}
            transformData={handleTransformGoodsFixData}
            initialValues={{ modifyType: 1 }}
          />
        ),
        authId: '64',
      },
      ...(isGoodsDimension
        ? [
            {
              key: 'syncStoreProductImage',
              label: (
                <SyncStoreProductImageModal
                  descriptionContent={
                    <>
                      <Flex gap={4}>
                        <Typography.Text>
                          1、主图和详情图会根据商品编码匹配店铺商品，规格图会根据规格编码匹配店铺商品规格
                        </Typography.Text>
                      </Flex>
                      <Flex gap={4}>
                        <Typography.Text>
                          2、如果
                          <Typography.Link
                            onClick={() => {
                              openTab(routerMap.systemConfiguration.route);
                            }}
                          >
                            【系统配置-商品配置】
                          </Typography.Link>
                          开启了商品主图、详情图、规格图自动同步到平台铺货资料，则商品同步成功后，对应的平台铺货资料也会更新
                        </Typography.Text>
                      </Flex>
                    </>
                  }
                  tableRef={tableRef}
                  type={GoodsCombineType.普通}
                  authId={authIdsMap.goodsInfo.edit}
                  goodsIdFiledName="controlGoodsId"
                />
              ),
              authId: authIdsMap.goodsInfo.edit,
            },
          ]
        : []),
      {
        key: 'syncStoreInfo',
        label: (
          <BatchSyncFieldsInfoModal
            tableRef={
              tableRef as unknown as RefObject<BizTableRef<CommonRecord>>
            }
            goodsIdKey={isGoodsDimension ? 'id' : 'goodsId'}
          />
        ),
        authId: '64',
      },
      {
        key: 'pushToCloudWarehouse',
        label: (
          <PushToCloudWarehouse
            tableRef={tableRef}
            isGoodsDimension={isGoodsDimension}
          />
        ),
        authId: authIdsMap.goodsInfo?.pushToCloudWarehouse,
      },
    ];
  }, [
    openTaxRate,
    tableRef,
    handleTransformBaseInfoData,
    selectedDimension,
    isGoodsDimension,
    onBeforeTriggerGoodsTag,
    onBatchUpdateGoodsTag,
    handleTransformGoodsFixData,
    openTab,
  ]);

  const handleExportCheck = useCallback(async () => {
    const values = {
      ...searchParamsRef.current,
      pageSize: 200,
      queryType: exportQueryType,
    };
    const params = {
      templateId: ExportBusinessType.商品信息导出,
      fileName: ExportBusinessType[ExportBusinessType.商品信息导出],
      queryCondition: values,
      userExportConfigs: [
        ...getUserExportConfigs(openTaxRate),
        ...exportColumns,
      ],
    };

    const res = await exportGoodsList(params);
    if (res.success) {
      openTab(routerMap.exportResult.route, {
        search: { businessType: ExportBusinessType.商品信息导出 },
      });
    }
  }, [exportQueryType, openTaxRate, exportColumns, exportGoodsList, openTab]);

  const [filedEmptyForm] = Form.useForm<{
    filedEmpty: number;
  }>();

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
                      if (jstItem?.authorizeStatus !== AuthorizeStates.已授权) {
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
                              openTab(routerMap.externalSystemConnection.route);
                            }, 500);
                          },
                        });
                        return false;
                      }
                      return true;
                    }}
                    dockingId={jstItem?.id || ''}
                    goodsType={ProductType.单品}
                  />
                ),
                key: 'batchDown',
                authId: authIdsMap.externalSystemConnection.captureProducts,
              },
            ],
          }}
          icon={<DownOutlined />}
          buttonAuthId={authIdsMap.goodsInfo.add}
          onClick={onClickToCreate}
        >
          新增
        </Dropdown.Button>
        <ImportButtonV2
          items={[
            {
              key: 'addImport',
              label: '导入新增',
              authId: authIdsMap.goodsInfo.add,
              title: '导入新增商品',
              desc: [
                {
                  text: '请谨慎填写商品的ISBN，若由于填写的ISBN本身错误或不规范导致匹配到的图书标品有误，书链通不承担责任',
                  style: {
                    color: '#FF4D4F',
                  },
                },
                {
                  text: '商品类型未填写，导入时优先按ISBN匹配书链通图书标品库，未匹配到继续用商品编码匹配；当匹配到时商品的图书相关字段以标品为准，商品类型=图书类，未匹配到时，商品类型=准图书类(缺少资料)',
                  isImportant: true,
                },
                {
                  text: '商品类型填写，按照填写的商品类型对应的商品保存逻辑执行必填校验',
                },
              ],
              onDownloadTemplate: async () => {
                const { data } =
                  await basicGoodsImportEditTemplateDownloadMutate({
                    queryType: exportQueryType,
                    enableTaxRateManagement: !!openTaxRate,
                  });

                return data;
              },
              onOk: (file, cb) => handleImportGoodsList(file, cb),
            },
            {
              key: 'editImport',
              label: '导入修改',
              authId: authIdsMap.goodsInfo.edit,
              title: '导入修改商品',
              downloadRightWrapCustomizeElement: (
                <FieldEmptyForm
                  formId="editImportForm"
                  formInstance={filedEmptyForm}
                  tips="支持更新为空的字段包括：商家自建分类、规格图url、规格条码、商品简名、商品条码、固定成本价、商品税率(%)、选品市场分类、商品标签、供应商规格编码 供应商商品编码、供应商备注、商品备注、商品品牌、重量(kg)、箱规、最低售价、标准售价、基础分销价、1级分销价、2级分销价、3级分销价、4级分销价、5级分销价、宝贝链接抓图、自定义字段（商品类型为准图时，图书名称、定价、出版时间、出版社、作者、重量(kg)也支持更新为空）"
                />
              ),

              onCancel: () => {
                filedEmptyForm.resetFields();
              },
              desc: [
                {
                  text: '规格编码为必填字段；导入模板只要包含规格编码即可导入（如比下载的模板多了列/缺少列/列顺序不同）',
                  isImportant: true,
                },
                {
                  text: '下载模板时将默认导出当前列表查询出的商品信息；若未做查询则导出全部商品',
                  isImportant: true,
                },
                {
                  text: '导入时按规格编码匹配，匹配到则覆盖更新',
                },
                {
                  text: '准图书类商品导入时会按ISBN或商品编码匹配官方标品；匹配到商品的图书相关字段均取官方标品，不以模板为准；未匹配到则按模板导入',
                },
              ],
              onDownloadTemplate: handleExportCheck,
              onOk: (file, cb) => handleImportGoodsList(file, cb, true),
            },
            {
              key: 'multiSupplierImport',
              label: '导入多供应商',
              authId: authIdsMap.goodsInfo.multiSupplierImport,
              title: '导入多供应商',
              desc: [
                {
                  text: '规格编码+供应商已存在时，将使用文件中填写的内容覆盖更新已有信息；不存在时，则将新增商品的供应商',
                },
                {
                  text: (
                    <>
                      商品未设置过默认供应商时，若文件中存在多供应商，将
                      <Typography.Text className="text-red-6">
                        使用商品第一行的供应商作为默认供应商
                      </Typography.Text>
                    </>
                  ),
                },
                {
                  text: '若商品已存在默认供应商，如需修改默认供应商的信息，请前往商品信息-导入-导入修改中操作',
                },
              ],
              businessType: ImportBusinessType['商品导入多供应商'],
              onOk: async (file, cb) => {
                const { success } = await basicGoodsMultiSupplierImportMutate({
                  fileName: file.name,
                  fileUrl: file.url,
                });

                if (success) {
                  cb?.();
                  msgSuccess('操作成功');
                  openTab(routerMap.importResult.route, {
                    search: {
                      businessType: ImportBusinessType.商品导入多供应商,
                    },
                  });
                }
              },
            },
          ]}
        />
        <BatchDropdown
          tableRef={tableRef}
          reload={reloadTable}
          enableProps={
            isGoodsDimension
              ? {
                  batchResult: true,
                  tableId: 'goodsInfoListEnable',
                  authId: '67',
                  onConfirm: onBatchEnable,
                }
              : undefined
          }
          disableProps={
            isGoodsDimension
              ? {
                  batchResult: true,
                  tableId: 'goodsInfoListDisable',
                  authId: '66',
                  onConfirm: onBatchDisable,
                  copyKey: 'code',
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
                }
              : undefined
          }
          deleteProps={{
            batchResult: true,
            isAsync: true,
            tableId: 'goodsInfoListDelete',
            authId: '65',
            getTableColumns: () => [
              {
                title: isGoodsDimension ? '商品编码' : '规格编码',
                dataIndex: 'code',
                key: 'code',
              },
              {
                title: isGoodsDimension ? '商品名称' : '规格名称',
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

        <CommodityPrice
          authId={authIdsMap.goodsInfo.distributionPriceControl}
          tableRef={tableRef}
          goodsIdFiledName="controlGoodsId"
        />

        <Condition
          visible={
            !!(!isGoodsDimension && userInfo?.tenantType !== UserType.客户)
          }
        >
          <DropdownButton
            buttonText="库存同步"
            overlayClassName={twMerge('ant-row-clickRowNotSave')}
            menu={{
              onClick: handleDropdownClick,
              items: [
                {
                  authId: '2093',
                  label: '开启库存同步',
                  key: 'enableStockSync',
                },
                {
                  authId: '2093',
                  label: '关闭库存同步',
                  key: 'disableStockSync',
                },
              ],
            }}
          />
        </Condition>
        <Condition visible>
          <DropdownButton
            buttonText="批量关联素材包"
            overlayClassName={twMerge(
              styles.dropdown,
              'ant-row-clickRowNotSave',
            )}
            key="relationPackage"
            menu={{ items: relationPackageItems }}
          />
        </Condition>
        <Condition visible>
          <DropdownButton
            overlayClassName={twMerge(
              styles.dropdown,
              'ant-row-clickRowNotSave',
            )}
            key="productUpdate"
            buttonText="商品更新"
            menu={{ items: productUpdateItems }}
          />
        </Condition>
        <Button
          onClick={() => {
            if (!hasGoodsConfigAuth) {
              msgWarn(noAuthMessage);
              return;
            }

            openTab(routerMap.systemConfiguration.route, {
              tabSearch: {},
            });
          }}
        >
          商品配置
        </Button>
      </Space>
    );
  }, [
    jstItem,
    onClickToCreate,
    filedEmptyForm,
    handleExportCheck,
    tableRef,
    reloadTable,
    isGoodsDimension,
    onBatchEnable,
    onBatchDisable,
    onBatchDelete,
    operationItems,
    userInfo?.tenantType,
    handleDropdownClick,
    styles.dropdown,
    relationPackageItems,
    productUpdateItems,
    basicGoodsImportEditTemplateDownloadMutate,
    exportQueryType,
    openTaxRate,
    handleImportGoodsList,
    basicGoodsMultiSupplierImportMutate,
    openTab,
    hasGoodsConfigAuth,
  ]);

  const rightToolbar = useMemo(() => {
    return (
      <Flex gap={8} align="center">
        <Dropdown
          menu={{
            items: [
              {
                label: '基础视角',
                key: 'base',
                onClick: () => {
                  tableRef?.current?.resetRowEditState();
                  setVisualAngle('base');
                },
              },
              {
                label: '库存视角',
                key: 'inventory',
                onClick: () => {
                  tableRef?.current?.resetRowEditState();
                  setVisualAngle('inventory');
                },
              },
            ],
          }}
        >
          <Button className="!gap-0 !p-xxs" type="text">
            <Typography.Text>
              {visualAngle === 'base' ? '基础视角' : '库存视角'}
            </Typography.Text>
            <CaretDownOutlined />
          </Button>
        </Dropdown>
        <InboxOutlined
          className="cursor-pointer px-xs py-xxs text-[18px] text-primary"
          onClick={gotoDraft}
        />
      </Flex>
    );
  }, [visualAngle, gotoDraft]);

  useEffect(() => {
    if (visualAngle === 'base' || !searchData) {
      return;
    }

    const newParams = {
      ...searchData,
      queryType: exportQueryType,
    };

    mutateGoodsTotalData(newParams)
      .then((res) => {
        if (res.data) {
          const {
            /** 实际库存合计 */
            totalQuantityNo = DEFAULT_AMOUNT,
            /** 库存金额合计 */
            totalBasicSellingPriceAmount = DEFAULT_AMOUNT,
            /** 可销售库存合计 */
            totalSellableQuantityNo = DEFAULT_AMOUNT,
            /** 可发货库存合计 */
            totalStockDeliver = DEFAULT_AMOUNT,
            salesOneDay = DEFAULT_COUNT,
            salesSevenDay = DEFAULT_COUNT,
            salesThirtyDay = DEFAULT_COUNT,
            salesNinetyDay = DEFAULT_COUNT,
            salesTotal = DEFAULT_COUNT,
            returnOneDay = DEFAULT_COUNT,
            returnSevenDay = DEFAULT_COUNT,
            returnThirtyDay = DEFAULT_COUNT,
            returnNinetyDay = DEFAULT_COUNT,
            returnTotal = DEFAULT_COUNT,
            stockPurchaseWayBalance = DEFAULT_COUNT,
            stockTransferWayBalance = DEFAULT_COUNT,
            stockReturnWayBalance = DEFAULT_COUNT,
          } = res.data;
          setSummaryData({
            quantityNo: totalQuantityNo,
            basicSellingPriceAmount: totalBasicSellingPriceAmount,
            sellableQuantityNo: totalSellableQuantityNo,
            stockDeliver: totalStockDeliver,
            salesOneDay,
            salesSevenDay,
            salesThirtyDay,
            salesNinetyDay,
            salesTotal,
            returnOneDay,
            returnSevenDay,
            returnThirtyDay,
            returnNinetyDay,
            returnTotal,
            stockPurchaseWayBalance,
            stockTransferWayBalance,
            stockReturnWayBalance,
          });
        } else {
          setSummaryData({});
        }
      })
      .catch(() => {
        //
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchData, mutateGoodsTotalData, visualAngle]);

  const tableId = useMemo(() => {
    // 兼容之前存储的配置，仅在库存视角添加tableId的后缀
    const inventoryVisual = visualAngle === 'inventory' ? visualAngle : '';
    return 'goodsInfoList' + selectedDimension + inventoryVisual;
  }, [selectedDimension, visualAngle]);

  const onRowMouseEnter = useCallback(
    debounce((id: string) => {
      hasViewFixedCostPriceAuth && setHoveredRowId(id);
    }, 100),
    [hasViewFixedCostPriceAuth],
  );

  return (
    <VerticalSplitPane
      config={{
        minSize: 220,
      }}
      leftContext={
        <Tree
          treeRef={treeRef}
          height={windowHeight - 142}
          treeData={treeData}
          maxLabelLength={20}
          showSearch
          showAdd
          showDelete
          showEdit
          treeLoading={treeLoading}
          onTreeNodeChange={onTreeNodeChange}
          onTreeSortChange={onTreeSortChange}
          onTreeNodeAdd={onTreeNodeAdd}
          onSelect={onSelectTreeNode}
          deleteConfirm={{
            content: '确定要删除该分类吗？',
          }}
          searchPlaceholder="请输入分类名称定位"
        />
      }
      rightContext={
        <BizTable
          isTableFullScreen={false}
          requestConfig={{
            api: {
              url:
                selectedDimension === SelectedDimension['按规格']
                  ? basicGoodsPageSkuUrlV2
                  : basicGoodsPageSpuUrlV2,
            },
            beforeData: {
              beforeSearchData: (data: BasicGoodsPageCommonParams) => {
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

                const newParams = transformCustomFieldSearchParams(
                  newData,
                ) as BasicGoodsPageCommonParams;

                setSearchData(newParams);
                return newParams;
              },
            },
            extraParams: {
              distributionType: 1,
              // 不知道什么意思，后端让加的
              type: 1,
              draft: 0,
              categoryId: selectedNode?.key,
            },
            onBeforeRequest: (params) => {
              searchParamsRef.current = params;
            },
            needHandleBatchQuery: true,
          }}
          exportConfig={{
            businessType: isGoodsDimension
              ? ExportBusinessType.商品信息按商品导出
              : ExportBusinessType.商品信息按规格导出,
            authId: '2178',
            tableId,
            exportExtraParams: {
              // 规格维度
              dynamicHeader: selectedDimension === SelectedDimension['按规格'],
            },
          }}
          table={{
            id: tableId,
            virtual: true,
            columns,
            tableRef,
            rowKey: 'id',
            rowSelection: {
              type: 'checkbox',
              fixed: 'left',
              columnWidth: 42,
            },
            wrapperClassName: 'px-[12px]',
            batchCopyTooltip: '批量复制当前页数据',
            onRow: (record) => {
              return {
                onMouseEnter: () => onRowMouseEnter(record.id),
              };
            },
            columnsSetting:
              // 规格维度 & 基础视角
              selectedDimension === SelectedDimension['按规格'] &&
              visualAngle === 'base'
                ? {
                    footerLeftRender: (columns) => (
                      <CustomFormulaModal
                        columnConfig={columns}
                        trigger={
                          <Typography.Link className="flex items-center gap-xxs">
                            <PlusOutlined />
                            添加自定义公式列
                          </Typography.Link>
                        }
                        onBeforeTrigger={() => {
                          if (
                            customFormulaColumns.length >=
                            MAX_CUSTOM_FORMULA_COUNT
                          ) {
                            msgWarn('最多支持添加10个自定义公式列');
                            return false;
                          }

                          return true;
                        }}
                        onSuccess={() => {
                          void reloadCustomFormulaColumns();
                          tableRef.current?.reload();
                        }}
                      />
                    ),
                  }
                : undefined,
          }}
          rowEditConfig={{
            enabled: true,
            submit: async (changeProps, record, dataSource) => {
              const change = cloneDeep(changeProps);
              if (
                Object.hasOwnProperty.call(change, 'referenceCost') &&
                !isNil(change.referenceCost)
              ) {
                const cost = Number(change.referenceCost);
                change.referenceCost = !isNaN(cost)
                  ? cost.toFixed(4)
                  : undefined;
              }

              const params = isGoodsDimension
                ? {
                    id: record.id,
                    goodsId: record?.id,
                    goodsDimension: SelectedDimensionValue.按商品,
                    referenceCost: record?.referenceCost,
                    goodsName: record?.goodsName,
                    goodsShortName: record?.goodsShortName,
                    goodsRemarks: record?.goodsRemarks,
                    ...change,
                  }
                : {
                    goodsId: record.goodsId,
                    goodsSkuId: record?.id,
                    goodsDimension: SelectedDimensionValue.按规格,
                    goodsSkuName: record?.goodsSkuName,
                    referenceCost: record?.referenceCost,
                    goodsName: record?.goodsName,
                    goodsShortName: record?.goodsShortName,
                    goodsRemarks: record?.goodsRemarks,
                    ...change,
                  };
              const res =
                await basicGoodsUpdateSingleRowGoodsInfoMutate(params);
              if (res.success) {
                msgSuccess('编辑成功');
                if (isGoodsDimension) {
                  return change;
                } else {
                  //如果修改中包含修改了规格名称的话则只更新当前的其他的不管
                  const allData =
                    dataSource?.filter(
                      (item) => item.goodsId === record.goodsId,
                    ) ?? [];
                  if (allData?.length) {
                    return allData.map((skuItem) => {
                      return {
                        key: skuItem.id,
                        update:
                          skuItem?.id === record?.id
                            ? change
                            : {
                                ...change,
                                goodsSkuName: skuItem.goodsSkuName,
                              },
                      };
                    });
                  } else {
                    return false;
                  }
                }
              }
              return false;
            },
          }}
          summaryData={visualAngle === 'base' ? undefined : summaryData}
          search={{
            searchColumns: searchColumns as QueryFormListItem[],
            className: 'px-[8px]',
            enableQuerySettings: true,
          }}
          toolbar={{
            left: leftToolbar,
            right: rightToolbar,
          }}
        />
      }
    />
  );
};

export default GoodsInfo;

const useStyles = createStyles(({ css }) => ({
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
}));
