import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import type {
  FixedType,
  FormItemConfigDTO,
  TableColumnType,
} from '@slt/base-ui';
import {
  ColumnWidth,
  FileSearchOutlined,
  Flex,
  GoodsImage,
  msgSuccess,
  SysTooltip,
  TableOperationGroup,
  Tag,
  TypographyV2,
  useAuthProps,
} from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import type { BizTableRef } from '@slt/biz-ui';
import {
  GoodsCategoryCascader,
  OperationConfirm,
  OperationLogModal,
  type BizTableColumnType,
} from '@slt/biz-ui';
import { net } from '@slt/net';
import type {
  BasicGoodsPageSkuDTO,
  DistributionPriceExtension,
  RelatedParsingConfirmParams,
} from '@slt/services';
import {
  basicBrandListTenantBrand,
  basicResourceAssociateGoodsToResConfirm,
  bossBookPublisherSelectInput,
  bossGoodsSpuTypeTenantRelationQuery,
  goodsBatchDeleteSku,
  goodsBatchDeleteSpu,
} from '@slt/services';
import {
  DistributionLevel,
  enumToOptions,
  FieldCustomBusinessType,
  HaveOrNotEnum,
  LogSubdivisionModuleEnum,
  maxInputFourDecimal,
  PLACEHOLDER,
  ResourceAssociateEnum,
  SystemLogType,
} from '@slt/utils';
import { useCallback, useMemo, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  DistributionPriceControl,
  SelectedDimension,
  createSourceOptions,
  goodsInfoColumnSettings,
  selectedDimensionOptions,
} from '../constants';
import { createStyles } from 'antd-style';
import {
  ControlPriceDetailModal,
  SingleGoodsRelationModal,
  useFieldCustom,
  MultiSupplierModal,
  useCustomFormulaModal,
  type SkuMultiSupplierInfo,
} from '@/components/biz';
import { SingleGoodsRelatedModal } from './SingleGoodsRelatedModal';
import { useMutation } from '@slt/net-query';
import { useSegmentedValue } from '@/hooks/bizHooks';
import { authIdsMap } from '@/constants/authIds';
import { ReferenceCostColumn } from './ReferenceCostColumn';
import { useCostAuthContext } from '@/components/context/CostAuthContextProvider';

type Props = {
  visualAngle: 'base' | 'inventory';
  hoveredRowId?: string;
  openTaxRate?: boolean;
};

const renderDistributionPrice = (
  data: DistributionPriceExtension[],
  level: DistributionLevel,
) => {
  const price = data?.find(
    (item) => item.extensionKey === level,
  )?.extensionValue;

  return price;
};

export const useColumns = (props: Props) => {
  const { styles } = useStyles();
  const { visualAngle, hoveredRowId, openTaxRate } = props;
  const { openTab } = useOpenTab();

  const { hasAuth: hasViewAuth } = useAuthProps({
    authId: '1001',
  });

  const [searchParams] = useSearchParams();
  const selectedDimensionFromUrl = searchParams.get(
    'selectedDimension',
  ) as SelectedDimension;

  const tableRef = useRef<BizTableRef<BasicGoodsPageSkuDTO>>(null);

  const { columns: customFormulaColumns, reload: reloadCustomFormulaColumns } =
    useCustomFormulaModal(tableRef);

  const reloadTable = useCallback(() => {
    tableRef.current?.reload();
  }, [tableRef]);

  const { segmentedValue: selectedDimension, onSegmentedValueChange } =
    useSegmentedValue<SelectedDimension>({
      module: 'goodsInfo',
      forceUseInitValue: !!selectedDimensionFromUrl,
      initValue: selectedDimensionFromUrl || SelectedDimension['按规格'],
    });

  const { costVisible } = useCostAuthContext();

  const getEditCostPriceModal = useCallback(
    (record: BasicGoodsPageSkuDTO) => {
      // 无成本查看权限时不显示
      if (!costVisible) {
        return null;
      }

      const isGoodsDimension = selectedDimension === SelectedDimension.按商品;
      // NOTE：后端说使用3-商品id来拼接
      const id = isGoodsDimension ? record.id : record.goodsId;
      const businessId = '3-' + id;
      return (
        <OperationLogModal
          modalTitle="固定成本价修改记录"
          trigger={(showModal) => (
            <FileSearchOutlined
              className="ml-xxs text-lg text-primary"
              onClick={(e) => {
                e.stopPropagation();
                showModal();
              }}
              title="查看历史价格"
            />
          )}
          operateModule={routerMap.goodsInfo.name}
          searchSource={SystemLogType.ERP}
          id={businessId}
          tableId="1758794128900"
        />
      );
    },
    [costVisible, selectedDimension],
  );

  const onDelete = useCallback(
    async (ids: string[]) => {
      if (selectedDimension === SelectedDimension['按商品']) {
        return await net.fetch(
          goodsBatchDeleteSpu({ ids: ids.join(','), draft: 0 }),
        );
      } else {
        return await net.fetch(goodsBatchDeleteSku(ids.join(',')));
      }
    },
    [selectedDimension],
  );

  const onSelectedDimensionChange = useCallback(
    (value: SelectedDimension) => {
      onSegmentedValueChange(value);
      tableRef.current?.setSelectedRows([]);
      // 切换查看维度重置已有的排序参数
      tableRef.current?.resetSort();
    },
    [onSegmentedValueChange],
  );

  const { mutate: mutateConfirmPackage } = useMutation(
    basicResourceAssociateGoodsToResConfirm,
  );

  const handleConfirmPackage = useCallback(
    async (data: RelatedParsingConfirmParams[]) => {
      const { success } = await mutateConfirmPackage(data);

      if (success) {
        tableRef.current?.reload();
        msgSuccess('素材包关联成功');

        return true;
      }

      return false;
    },
    [mutateConfirmPackage, tableRef],
  );

  const toGoodsDetailPage = useCallback(
    (goodsId: string) => {
      openTab(routerMap.goodsInfoView.route, {
        search: { goodsId },
      });
    },
    [openTab],
  );

  const {
    searchColumns: fieldCustomSearchColumns,
    columns: fieldCustomColumns,
  } = useFieldCustom(FieldCustomBusinessType.商品);

  const spuGoodsNoColumn =
    useMemo((): TableColumnType<BasicGoodsPageSkuDTO> => {
      const columnSetting =
        goodsInfoColumnSettings[SelectedDimension['按商品']].common;

      return {
        title: columnSetting.goodsNo.title,
        key: columnSetting.goodsNo.key,
        sort: true,
        batchCopy: true,
        render: (_, record) => {
          const { goodsNo, id } = record;
          if (!goodsNo) {
            return null;
          }
          return (
            <TypographyV2.Text
              copyable
              className={`${hasViewAuth ? 'cursor-pointer text-primary' : ''} whitespace-pre`}
              onClick={hasViewAuth ? () => toGoodsDetailPage(id) : undefined}
            >
              {goodsNo}
            </TypographyV2.Text>
          );
        },
      };
    }, [hasViewAuth, toGoodsDetailPage]);

  const skuGoodsNoColumn = useMemo((): TableColumnType<CommonRecord> => {
    const columnSetting =
      goodsInfoColumnSettings[SelectedDimension['按规格']].common;

    return {
      title: columnSetting.goodsNo.title,
      key: columnSetting.goodsNo.key,
      sort: true,
      batchCopy: true,
      render: (_, record) => {
        const { goodsNo, goodsId } = record;
        if (!goodsNo) {
          return null;
        }

        const checkable = hasViewAuth && !!goodsId;
        return (
          <TypographyV2.Text
            copyable
            className={`${hasViewAuth ? 'cursor-pointer text-primary' : ''} whitespace-pre`}
            onClick={checkable ? () => toGoodsDetailPage(goodsId) : undefined}
          >
            {goodsNo}
          </TypographyV2.Text>
        );
      },
    };
  }, [hasViewAuth, toGoodsDetailPage]);

  const actionColumn = useMemo(() => {
    const columnSetting = goodsInfoColumnSettings.common;

    return {
      title: columnSetting.action.title,
      key: columnSetting.action.key,
      fixed: 'right' as FixedType,
      needExport: false,
      width: 150,
      render: (
        _: unknown,
        record: { id: string; goodsId?: string; quantityNo?: number },
      ) => {
        const { id, goodsId, quantityNo } = record;

        const onClickToEdit = (e: React.MouseEvent) => {
          e.stopPropagation();
          openTab(routerMap.goodsInfoEdit.route, {
            search: {
              goodsId:
                selectedDimension === SelectedDimension['按商品']
                  ? id
                  : goodsId,
            },
          });
        };

        const onClickToCopy = (e: React.MouseEvent) => {
          e.stopPropagation();
          openTab(routerMap.goodsInfoAdd.route, {
            search: {
              goodsId:
                selectedDimension === SelectedDimension['按商品']
                  ? id
                  : goodsId,
            },
          });
        };

        return (
          <TableOperationGroup
            onClick={(e: React.MouseEvent<HTMLElement>) => e.stopPropagation()}
            operationList={[
              {
                label: (
                  <TypographyV2.Link
                    className="ant-row-clickRowNotSave"
                    authId="64"
                    onClick={onClickToEdit}
                  >
                    编辑
                  </TypographyV2.Link>
                ),
                key: 'edit',
                show: true,
                authId: '64',
              },
              {
                label: (
                  <TypographyV2.Link
                    className="ant-row-clickRowNotSave"
                    authId="63"
                    onClick={onClickToCopy}
                  >
                    复制
                  </TypographyV2.Link>
                ),
                key: 'copy',
                show: true,
                authId: '63',
              },
              {
                label: (
                  <OperationConfirm
                    batchResult={false}
                    successMsg="删除成功"
                    reload={reloadTable}
                    modalProps={{
                      title: '提示',
                      content: '是否确认删除所选数据',
                      type: 'info',
                    }}
                    onConfirm={() => onDelete([record.id])}
                  >
                    {(onClick) => {
                      return (
                        <TypographyV2.Link authId="65" onClick={onClick}>
                          删除
                        </TypographyV2.Link>
                      );
                    }}
                  </OperationConfirm>
                ),
                key: 'online',
                show: true,
                authId: '65',
              },
              {
                label: (
                  <OperationLogModal
                    operateModule={routerMap.goodsInfo.name}
                    searchSource={SystemLogType.ERP}
                    id={
                      selectedDimension === SelectedDimension['按商品']
                        ? record.id
                        : record.goodsId
                    }
                    extraParams={{
                      excludeOperateTypeList: [
                        LogSubdivisionModuleEnum.固定成本价修改,
                        LogSubdivisionModuleEnum.固定成本价新增,
                      ],
                    }}
                    tableId="1736304329"
                  />
                ),
                key: 'log',
                show: true,
              },
            ]}
          />
        );
      },
    };
  }, [onDelete, reloadTable, openTab, selectedDimension]);

  const columns = useMemo(() => {
    switch (selectedDimension) {
      case SelectedDimension['按商品']: {
        switch (visualAngle) {
          case 'base': {
            const columnSetting =
              goodsInfoColumnSettings[selectedDimension].base;

            return [
              {
                title: columnSetting.mainPicUrlList.title,
                key: columnSetting.mainPicUrlList.key,
                render: (_, record) => {
                  const url = record.mainPicUrlList?.[0]?.url;
                  if (url) {
                    return <GoodsImage size="small" key={url} src={url} />;
                  }
                },
              },
              spuGoodsNoColumn,
              {
                title: columnSetting.goodsName.title,
                key: columnSetting.goodsName.key,
                sort: true,
                editable: true,
                valueType: 'input',
                fieldProps: { maxLength: 100 },
                formItemProps: {
                  rules: [{ required: true, message: '请输入商品名称' }],
                },
                render: (record) => {
                  return (
                    <TypographyV2.Text className="whitespace-pre">
                      {record?.goodsName}
                    </TypographyV2.Text>
                  );
                },
              },
              {
                title: columnSetting.goodsShortName.title,
                key: columnSetting.goodsShortName.key,
                sort: true,
                editable: true,
                valueType: 'input',
                fieldProps: { maxLength: 40 },
              },
              {
                title: columnSetting.barcode.title,
                key: columnSetting.barcode.key,
                sort: true,
              },
              {
                title: columnSetting.referenceCost.title,
                key: columnSetting.referenceCost.key,
                width: 120,
                sort: true,
                editable: true,
                valueType: 'inputNumberWithAuth',
                fieldProps: {
                  min: 0,
                  max: maxInputFourDecimal,
                  scene: 'unitPrice',
                },
                render: (text: string | BasicGoodsPageSkuDTO, record) => {
                  return (
                    <ReferenceCostColumn
                      text={text}
                      record={record}
                      hoveredRowId={hoveredRowId}
                      getEditCostPriceModal={getEditCostPriceModal}
                    />
                  );
                },
              },
              ...(openTaxRate
                ? [
                    {
                      title: columnSetting.taxRate.title,
                      key: columnSetting.taxRate.key,
                      sort: true,
                    },
                  ]
                : []),
              {
                title: columnSetting.isbn.title,
                key: columnSetting.isbn.key,
                sort: true,
                batchCopy: true,
                render: (value) =>
                  value ? (
                    <TypographyV2.Text copyable>{value}</TypographyV2.Text>
                  ) : (
                    PLACEHOLDER
                  ),
              },
              {
                title: columnSetting.bookName.title,
                key: columnSetting.bookName.key,
                sort: true,
              },
              {
                title: columnSetting.price.title,
                key: columnSetting.price.key,
                sort: true,
              },
              {
                title: columnSetting.priceControlFlag.title,
                key: columnSetting.priceControlFlag.key,
                titleRender: (title) => {
                  return (
                    <>
                      {title}
                      <SysTooltip title="仅支持对自有商品设置控价，分销商品继承供应商的控价信息且不可修改" />
                    </>
                  );
                },
                render: (value: boolean, record: any) => {
                  if (value) {
                    return (
                      <ControlPriceDetailModal
                        label="商品"
                        id={record.controlGoodsId}
                      />
                    );
                  }

                  return null;
                },
              },
              {
                title: columnSetting.publisherName.title,
                key: columnSetting.publisherName.key,
                sort: true,
              },
              {
                title: columnSetting.publishDate.title,
                key: columnSetting.publishDate.key,
                sort: true,
              },
              {
                title: columnSetting.author.title,
                key: columnSetting.author.key,
                sort: true,
              },
              {
                title: columnSetting.productTagName.title,
                key: columnSetting.productTagName.key,
                sort: true,
                render: (_, record) => {
                  return record.tagInfoList
                    ?.map((item) => item.productTagName)
                    .join(',');
                },
              },
              {
                title: columnSetting.goodsRemarks.title,
                key: columnSetting.goodsRemarks.key,
                sort: true,
                editable: true,
                valueType: 'input',
                fieldProps: { maxLength: 100 },
              },
              {
                title: columnSetting.brandName.title,
                key: columnSetting.brandName.key,
                sort: true,
                render: (_, record) => {
                  const { brandInfoList } = record;
                  if (!brandInfoList || brandInfoList.length === 0) {
                    return PLACEHOLDER;
                  }
                  return brandInfoList[0].brandName || PLACEHOLDER;
                },
              },
              {
                title: columnSetting.resourceId.title,
                key: columnSetting.resourceId.key,
                titleRender: (title) => (
                  <>
                    {title}
                    <SysTooltip title="可以从素材库中关联素材包，当下游分销商选品后，可以下载对应的素材包" />
                  </>
                ),
                render: (value: string, record: BasicGoodsPageSkuDTO) => {
                  if (!value) {
                    return (
                      <Flex>
                        <TypographyV2.Text>未关联，</TypographyV2.Text>
                        <SingleGoodsRelationModal
                          type={ResourceAssociateEnum.商品}
                          basicInfo={{
                            id: record.id,
                            name: record.goodsName ?? '',
                            code: record.goodsNo ?? '',
                          }}
                          trigger={
                            <TypographyV2.Link
                              authId={{
                                authId: '2101',
                                authType: 'disabled',
                              }}
                              onClick={(e) => {
                                e.stopPropagation();
                                tableRef?.current?.resetRowEditState();
                              }}
                            >
                              去关联
                            </TypographyV2.Link>
                          }
                          onOk={handleConfirmPackage}
                        />
                      </Flex>
                    );
                  }
                  return (
                    <SingleGoodsRelatedModal
                      basicInfo={{
                        id: record.id,
                        name: record.goodsName ?? '',
                        code: record.goodsNo ?? '',
                      }}
                      packageInfo={{
                        id: value,
                        name: record.resourceName ?? '',
                      }}
                      tableRef={tableRef}
                      trigger={
                        <TypographyV2.Link
                          authId={{
                            authId: '2101',
                            authType: 'disabled',
                          }}
                          onClick={(e) => {
                            e.stopPropagation();
                            tableRef?.current?.resetRowEditState();
                          }}
                        >
                          已关联
                        </TypographyV2.Link>
                      }
                    />
                  );
                },
              },
              {
                title: columnSetting.goodsTypeName.title,
                key: columnSetting.goodsTypeName.key,
                sort: true,
              },
              {
                title: columnSetting.categoryName.title,
                key: columnSetting.categoryName.key,
                sort: true,
              },
              {
                title: columnSetting.bookCategoryName.title,
                key: columnSetting.bookCategoryName.key,
              },
              {
                title: columnSetting.enable.title,
                key: columnSetting.enable.key,
                sort: true,
                render: (value: number) => {
                  return value ? '启用' : '停用';
                },
              },
              {
                title: columnSetting.createSourceName.title,
                key: columnSetting.createSourceName.key,
                sort: true,
              },
              {
                title: columnSetting.createUserName.title,
                key: columnSetting.createUserName.key,
                sort: true,
              },
              {
                width: 'time',
                title: columnSetting.gmtCreate.title,
                key: columnSetting.gmtCreate.key,
                sort: true,
              },
              {
                title: columnSetting.modifiedUserName.title,
                key: columnSetting.modifiedUserName.key,
                sort: true,
              },
              {
                title: columnSetting.gmtModified.title,
                key: columnSetting.gmtModified.key,
                width: 'time',
                sort: true,
              },
              ...fieldCustomColumns,
              actionColumn,
            ] as BizTableColumnType<BasicGoodsPageSkuDTO>[];
          }
          case 'inventory': {
            const columnSetting =
              goodsInfoColumnSettings[selectedDimension].inventory;
            return [
              {
                title: columnSetting.mainPicUrlList.title,
                key: columnSetting.mainPicUrlList.key,
                render: (_, record) => {
                  const url = record.mainPicUrlList?.[0]?.url;
                  if (url) {
                    return <GoodsImage size="small" key={url} src={url} />;
                  }
                },
              },
              spuGoodsNoColumn,
              {
                title: columnSetting.goodsName.title,
                key: columnSetting.goodsName.key,
                sort: true,
                render: (_, record) => {
                  return (
                    <TypographyV2.Text className="whitespace-pre">
                      {record?.goodsName}
                    </TypographyV2.Text>
                  );
                },
              },
              {
                title: columnSetting.goodsShortName.title,
                key: columnSetting.goodsShortName.key,
                sort: true,
              },
              {
                title: columnSetting.referenceCost.title,
                key: columnSetting.referenceCost.key,
                width: 120,
                sort: true,
                render: (_: string, record) => {
                  const { referenceCost, id } = record || {};
                  return (
                    <TypographyV2.Text>
                      {referenceCost || PLACEHOLDER}
                      {id === hoveredRowId
                        ? getEditCostPriceModal(record)
                        : null}
                    </TypographyV2.Text>
                  );
                },
              },
              {
                title: columnSetting.quantityNo.title,
                key: columnSetting.quantityNo.key,
                render: (value: number) => {
                  return value ? value : 0;
                },
              },
              {
                title: columnSetting.basicSellingPrice.title,
                key: columnSetting.basicSellingPrice.key,
              },
              {
                title: columnSetting.basicSellingPriceAmount.title,
                key: columnSetting.basicSellingPriceAmount.key,
                width: 120,
              },
              {
                title: columnSetting.sellableQuantityNo.title,
                key: columnSetting.sellableQuantityNo.key,
                render: (value: number) => {
                  return value ? value : 0;
                },
              },
              {
                title: columnSetting.stockDeliver.title,
                key: columnSetting.stockDeliver.key,
                render: (value: number) => {
                  return value ? value : 0;
                },
              },
              {
                title: columnSetting.stockPurchaseWayBalance.title,
                key: columnSetting.stockPurchaseWayBalance.key,
                tooltips:
                  '已确认状态的采购订单中待入库数之和，待入库数<0时当0处理（超入）',
              },
              {
                title: columnSetting.stockTransferWayBalance.title,
                key: columnSetting.stockTransferWayBalance.key,
                tooltips:
                  '已确认的调拨出库单中待入库数之和，待入库数=出库数量-已入库数量，待入库数<0时当0处理（超入）',
              },
              {
                title: columnSetting.stockReturnWayBalance.title,
                key: columnSetting.stockReturnWayBalance.key,
                tooltips: '已审核且待收货的售后单中申请数量之和',
              },
              {
                width: 'number',
                title: columnSetting.salesOneDay.title,
                key: columnSetting.salesOneDay.key,
                tooltips:
                  '按订单付款时间统计，存在1天延迟（不包含今天新增的订单）',
              },
              {
                width: 'number',
                title: columnSetting.salesSevenDay.title,
                key: columnSetting.salesSevenDay.key,
                tooltips:
                  '按订单付款时间统计，存在1天延迟（不包含今天新增的订单）',
              },
              {
                width: 'number',
                title: columnSetting.salesThirtyDay.title,
                key: columnSetting.salesThirtyDay.key,
                tooltips:
                  '按订单付款时间统计前30天的订单，存在1天延迟（不包含今天新增的订单）',
              },
              {
                width: 'number',
                title: columnSetting.salesNinetyDay.title,
                key: columnSetting.salesNinetyDay.key,
                tooltips:
                  '按订单付款时间统计前90天的订单，存在1天延迟（不包含今天新增的订单）',
              },
              {
                width: 'number',
                title: columnSetting.salesTotal.title,
                key: columnSetting.salesTotal.key,
                tooltips:
                  '统计所有非已取消订单，存在1天延迟（不包含今天新增的订单）',
              },
              {
                width: 'remark',
                title: columnSetting.returnOneDay.title,
                key: columnSetting.returnOneDay.key,
                tooltips:
                  '按售后单审核时间统计退货/换货的数量，存在1天延迟（不包含今天新增的售后单）',
              },
              {
                width: 'remark',
                title: columnSetting.returnSevenDay.title,
                key: columnSetting.returnSevenDay.key,
                tooltips:
                  '按售后单审核时间统计前7天退货/换货的数量，存在1天延迟（不包含今天新增的售后单）',
              },
              {
                width: 'remark',
                title: columnSetting.returnThirtyDay.title,
                key: columnSetting.returnThirtyDay.key,
                tooltips:
                  '按售后单审核时间统计前30天退货/换货的数量，存在1天延迟（不包含今天新增的售后单）',
              },
              {
                width: 'remark',
                title: columnSetting.returnNinetyDay.title,
                key: columnSetting.returnNinetyDay.key,
                tooltips:
                  '按售后单审核时间统计前90天退货/换货的数量，存在1天延迟（不包含今天新增的售后单）',
              },
              {
                width: 'remark',
                title: columnSetting.returnTotal.title,
                key: columnSetting.returnTotal.key,
                tooltips:
                  '按售后单审核时间统计所有退货/换货的数量，存在1天延迟（不包含今天新增的售后单）',
              },
              actionColumn,
            ] as TableColumnType<BasicGoodsPageSkuDTO>[];
          }
          default: {
            return [];
          }
        }
      }
      case SelectedDimension['按规格']: {
        switch (visualAngle) {
          case 'base': {
            const columnSetting =
              goodsInfoColumnSettings[selectedDimension].base;

            return [
              {
                title: columnSetting.specPicUrlList.title,
                key: columnSetting.specPicUrlList.key,
                render: (_, record) => {
                  const url = record.specPicUrlList?.[0]?.url;
                  if (url) {
                    return <GoodsImage size="small" key={url} src={url} />;
                  }
                },
              },
              {
                title: columnSetting.goodsSkuNo.title,
                key: columnSetting.goodsSkuNo.key,
                sort: true,
                batchCopy: true,
                render: (value) =>
                  value ? (
                    <TypographyV2.Text copyable>{value}</TypographyV2.Text>
                  ) : (
                    PLACEHOLDER
                  ),
              },
              {
                title: columnSetting.goodsSkuName.title,
                key: columnSetting.goodsSkuName.key,
                sort: true,
                editable: true,
                valueType: 'input',
                fieldProps: { maxLength: 100 },
                formItemProps: {
                  rules: [{ required: true, message: '请输入规格名称' }],
                },
              },
              skuGoodsNoColumn,
              {
                title: columnSetting.goodsName.title,
                key: columnSetting.goodsName.key,
                sort: true,
                editable: true,
                valueType: 'input',
                fieldProps: { maxLength: 100 },
                formItemProps: {
                  rules: [{ required: true, message: '请输入商品名称' }],
                },
                render: (record) => {
                  return (
                    <TypographyV2.Text className="whitespace-pre">
                      {record?.goodsName}
                    </TypographyV2.Text>
                  );
                },
              },
              {
                title: columnSetting.goodsShortName.title,
                key: columnSetting.goodsShortName.key,
                sort: true,
                editable: true,
                valueType: 'input',
                fieldProps: { maxLength: 40 },
              },
              {
                title: columnSetting.skuBarcode.title,
                key: columnSetting.skuBarcode.key,
                sort: true,
              },
              {
                title: columnSetting.barcode.title,
                key: columnSetting.barcode.key,
                sort: true,
              },
              {
                title: columnSetting.referenceCost.title,
                key: columnSetting.referenceCost.key,
                width: 120,
                sort: true,
                editable: true,
                valueType: 'inputNumberWithAuth',
                fieldProps: {
                  min: 0,
                  max: maxInputFourDecimal,
                  scene: 'unitPrice',
                },
                render: (text: string | BasicGoodsPageSkuDTO, record) => {
                  return (
                    <ReferenceCostColumn
                      text={text}
                      record={record}
                      hoveredRowId={hoveredRowId}
                      getEditCostPriceModal={getEditCostPriceModal}
                    />
                  );
                },
              },
              ...(openTaxRate
                ? [
                    {
                      title: columnSetting.taxRate.title,
                      key: columnSetting.taxRate.key,
                      sort: true,
                    },
                  ]
                : []),
              {
                title: columnSetting.weight.title,
                key: columnSetting.weight.key,
                width: 120,
                sort: true,
              },
              {
                title: columnSetting.cartonDimensions.title,
                key: columnSetting.cartonDimensions.key,
                sort: true,
              },
              {
                title: columnSetting.lowestPrice.title,
                key: columnSetting.lowestPrice.key,
                width: 120,
                sort: true,
              },
              {
                title: columnSetting.standardPrice.title,
                key: columnSetting.standardPrice.key,
                width: 120,
                sort: true,
              },
              {
                title: columnSetting.basicDistributionPrice.title,
                key: columnSetting.basicDistributionPrice.key,
                width: 120,
                sort: true,
              },
              {
                title: columnSetting.level1DistributionPrice.title,
                key: columnSetting.level1DistributionPrice.key,
                sort: true,
                width: 120,
                render: (_: unknown, record: CommonRecord) => {
                  return renderDistributionPrice(
                    record.extensionPriceList,
                    DistributionLevel.L1,
                  );
                },
              },
              {
                title: columnSetting.level2DistributionPrice.title,
                key: columnSetting.level2DistributionPrice.key,
                width: 120,
                sort: true,
                render: (_: unknown, record: CommonRecord) => {
                  return renderDistributionPrice(
                    record.extensionPriceList,
                    DistributionLevel.L2,
                  );
                },
              },
              {
                title: columnSetting.level3DistributionPrice.title,
                key: columnSetting.level3DistributionPrice.key,
                width: 120,
                sort: true,
                render: (_: unknown, record: CommonRecord) => {
                  return renderDistributionPrice(
                    record.extensionPriceList,
                    DistributionLevel.L3,
                  );
                },
              },
              {
                title: columnSetting.level4DistributionPrice.title,
                key: columnSetting.level4DistributionPrice.key,
                width: 120,
                sort: true,
                render: (_: unknown, record: CommonRecord) => {
                  return renderDistributionPrice(
                    record.extensionPriceList,
                    DistributionLevel.L4,
                  );
                },
              },
              {
                title: columnSetting.level5DistributionPrice.title,
                key: columnSetting.level5DistributionPrice.key,
                width: 120,
                sort: true,
                render: (_: unknown, record: CommonRecord) => {
                  return renderDistributionPrice(
                    record.extensionPriceList,
                    DistributionLevel.L5,
                  );
                },
              },
              {
                title: columnSetting.syncStock.title,
                titleRender: (text: string) => (
                  <>
                    {text}
                    <SysTooltip
                      title={
                        <div>
                          <div>库存同步有3层设置：</div>
                          <div>1、商品设置</div>
                          <Flex>
                            2、
                            <TypographyV2.Link
                              authId={{
                                authId: authIdsMap.inventorySync.access,
                                authType: 'text',
                              }}
                              onClick={() => {
                                openTab(routerMap.inventorySync.route);
                              }}
                            >
                              店铺商品设置
                            </TypographyV2.Link>
                          </Flex>
                          <Flex>
                            3、
                            <TypographyV2.Link
                              authId={{
                                authId: authIdsMap.shopManagement.access,
                                authType: 'text',
                              }}
                              onClick={() => {
                                openTab(routerMap.shopManagement.route);
                              }}
                            >
                              店铺设置
                            </TypographyV2.Link>
                          </Flex>
                          <div>
                            此处为商品设置，3处设置均需开启才会自动同步库存
                          </div>
                        </div>
                      }
                    />
                  </>
                ),
                key: columnSetting.syncStock.key,
                sort: true,
                render: (value: number) => {
                  // 0关 1开
                  return value ? (
                    <Tag color="success">已开启</Tag>
                  ) : (
                    <Tag color="error">未开启</Tag>
                  );
                },
              },
              {
                title: columnSetting.isbn.title,
                key: columnSetting.isbn.key,
                sort: true,
                batchCopy: true,
                render: (value) =>
                  value ? (
                    <TypographyV2.Text copyable>{value}</TypographyV2.Text>
                  ) : (
                    PLACEHOLDER
                  ),
              },
              {
                title: columnSetting.bookName.title,
                key: columnSetting.bookName.key,
                sort: true,
              },
              {
                title: columnSetting.price.title,
                key: columnSetting.price.key,
                sort: true,
              },
              {
                title: columnSetting.priceControlFlag.title,
                key: columnSetting.priceControlFlag.key,
                titleRender: (title) => {
                  return (
                    <>
                      {title}
                      <SysTooltip title="仅支持对自有商品设置控价，分销商品继承供应商的控价信息且不可修改" />
                    </>
                  );
                },
                render: (value: boolean, record: any) => {
                  if (value) {
                    return (
                      <ControlPriceDetailModal
                        label="商品"
                        id={record.controlGoodsId}
                      />
                    );
                  }

                  return null;
                },
              },
              {
                title: columnSetting.publisherName.title,
                key: columnSetting.publisherName.key,
                sort: true,
              },
              {
                title: columnSetting.productTagName.title,
                key: columnSetting.productTagName.key,
                sort: true,
                render: (_: unknown, record: BasicGoodsPageSkuDTO) => {
                  return record.tagInfoList
                    ?.map((item) => item.productTagName)
                    .join(',');
                },
              },
              {
                title: columnSetting.supplierName.title,
                key: columnSetting.supplierName.key,
                sort: true,
                render: (
                  _,
                  record: {
                    goodsSkuNo?: string;
                    goodsSkuName?: string;
                    skuSupplierInfoList?: (Omit<
                      SkuMultiSupplierInfo,
                      'supplier'
                    > & { supplierId: string; supplierName: string })[];
                  },
                ) => {
                  const targetInfo = record.skuSupplierInfoList?.find(
                    (item) => item.preset,
                  );

                  if (
                    !record.skuSupplierInfoList?.length ||
                    !targetInfo?.supplierId
                  ) {
                    return null;
                  }

                  const count = record.skuSupplierInfoList.length;

                  return (
                    <Flex gap={4} className="w-full">
                      <TypographyV2.Text
                        ellipsis
                        wrapClassName="flex !w-0 flex-1"
                        title={targetInfo?.supplierName}
                      >
                        {targetInfo?.supplierName}
                      </TypographyV2.Text>
                      {count > 1 ? (
                        <MultiSupplierModal
                          type="view"
                          skuCode={record.goodsSkuNo}
                          skuName={record.goodsSkuName}
                          trigger={
                            <Flex
                              justify="center"
                              align="center"
                              className="h-md min-w-md flex-none cursor-pointer rounded-[10px] bg-fill-secondary px-[3px]"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <TypographyV2.Link wrapClassName="flex items-center justify-center">
                                {count}
                              </TypographyV2.Link>
                            </Flex>
                          }
                          list={record.skuSupplierInfoList}
                        />
                      ) : null}
                    </Flex>
                  );
                },
              },
              {
                title: columnSetting.supplierSkuNo.title,
                key: columnSetting.supplierSkuNo.key,
                sort: true,
                render: (
                  _,
                  record: {
                    skuSupplierInfoList: (Omit<
                      SkuMultiSupplierInfo,
                      'supplier'
                    > & { supplierId: string; supplierName: string })[];
                  },
                ) => {
                  const targetInfo = record.skuSupplierInfoList?.find(
                    (item) => item.preset,
                  );

                  return targetInfo?.supplierSkuNo;
                },
              },
              {
                title: columnSetting.supplierSpuNo.title,
                key: columnSetting.supplierSpuNo.key,
                sort: true,
                render: (
                  _,
                  record: {
                    skuSupplierInfoList: (Omit<
                      SkuMultiSupplierInfo,
                      'supplier'
                    > & { supplierId: string; supplierName: string })[];
                  },
                ) => {
                  const targetInfo = record.skuSupplierInfoList?.find(
                    (item) => item.preset,
                  );

                  return targetInfo?.supplierSpuNo;
                },
              },
              {
                title: columnSetting.supplierRemark.title,
                key: columnSetting.supplierRemark.key,
                sort: true,
                render: (
                  _,
                  record: {
                    skuSupplierInfoList: (Omit<
                      SkuMultiSupplierInfo,
                      'supplier'
                    > & { supplierId: string; supplierName: string })[];
                  },
                ) => {
                  const targetInfo = record.skuSupplierInfoList?.find(
                    (item) => item.preset,
                  );

                  return targetInfo?.supplierRemark;
                },
              },
              {
                title: columnSetting.goodsRemarks.title,
                key: columnSetting.goodsRemarks.key,
                sort: true,
                editable: true,
                valueType: 'input',
                fieldProps: { maxLength: 100 },
              },
              {
                title: columnSetting.brandName.title,
                key: columnSetting.brandName.key,
                sort: true,
                render: (_, record) => {
                  const { brandInfoList } = record;
                  if (!brandInfoList || brandInfoList.length === 0) {
                    return PLACEHOLDER;
                  }
                  return brandInfoList[0].brandName || PLACEHOLDER;
                },
              },
              {
                title: columnSetting.resourceId.title,
                key: columnSetting.resourceId.key,
                titleRender: (title) => (
                  <>
                    {title}
                    <SysTooltip title="可以从素材库中关联素材包，当下游分销商选品后，可以下载对应的素材包" />
                  </>
                ),
                render: (value: string, record: BasicGoodsPageSkuDTO) => {
                  if (!value) {
                    return (
                      <Flex>
                        <TypographyV2.Text>未关联,</TypographyV2.Text>
                        <SingleGoodsRelationModal
                          type={ResourceAssociateEnum.商品}
                          basicInfo={{
                            id: record.goodsId ?? '',
                            name: record.goodsName ?? '',
                            code: record.goodsNo ?? '',
                          }}
                          trigger={
                            <TypographyV2.Link
                              authId={{
                                authId: '2101',
                                authType: 'disabled',
                              }}
                              onClick={(e) => {
                                e.stopPropagation();
                                tableRef?.current?.resetRowEditState();
                              }}
                            >
                              去关联
                            </TypographyV2.Link>
                          }
                          onOk={handleConfirmPackage}
                        />
                      </Flex>
                    );
                  }
                  return (
                    <SingleGoodsRelatedModal
                      basicInfo={{
                        id: record.goodsId ?? '',
                        name: record.goodsName ?? '',
                        code: record.goodsNo ?? '',
                      }}
                      packageInfo={{
                        id: value,
                        name: record.resourceName ?? '',
                      }}
                      tableRef={tableRef}
                      trigger={
                        <TypographyV2.Link
                          authId={{
                            authId: '2101',
                            authType: 'disabled',
                          }}
                          onClick={(e) => {
                            e.stopPropagation();
                            tableRef?.current?.resetRowEditState();
                          }}
                        >
                          已关联
                        </TypographyV2.Link>
                      }
                    />
                  );
                },
              },
              {
                title: columnSetting.goodsTypeName.title,
                key: columnSetting.goodsTypeName.key,
                sort: true,
              },
              {
                title: columnSetting.categoryName.title,
                key: columnSetting.categoryName.key,
                sort: true,
              },
              {
                title: columnSetting.bookCategoryName.title,
                key: columnSetting.bookCategoryName.key,
              },
              {
                title: columnSetting.enable.title,
                key: columnSetting.enable.key,
                sort: true,
                render: (value: number) => {
                  return value ? '启用' : '停用';
                },
              },
              {
                title: columnSetting.createSourceName.title,
                key: columnSetting.createSourceName.key,
                sort: true,
              },
              {
                title: columnSetting.createUserName.title,
                key: columnSetting.createUserName.key,
                sort: true,
              },
              {
                title: columnSetting.gmtCreate.title,
                key: columnSetting.gmtCreate.key,
                width: ColumnWidth.Time,
                sort: true,
              },
              {
                title: columnSetting.modifiedUserName.title,
                key: columnSetting.modifiedUserName.key,
                sort: true,
              },
              {
                title: columnSetting.gmtModified.title,
                key: columnSetting.gmtModified.key,
                width: 'time',
                sort: true,
              },
              ...fieldCustomColumns,
              ...customFormulaColumns,
              actionColumn,
            ] as TableColumnType<BasicGoodsPageSkuDTO>[];
          }
          case 'inventory': {
            const columnSetting =
              goodsInfoColumnSettings[selectedDimension].inventory;

            return [
              {
                title: columnSetting.specPicUrlList.title,
                key: columnSetting.specPicUrlList.key,
                render: (_, record) => {
                  const url = record.specPicUrlList?.[0]?.url;
                  if (url) {
                    return <GoodsImage size="small" key={url} src={url} />;
                  }
                },
              },
              {
                title: columnSetting.goodsSkuNo.title,
                key: columnSetting.goodsSkuNo.key,
                sort: true,
                batchCopy: true,
                render: (value) =>
                  value ? (
                    <TypographyV2.Text copyable>{value}</TypographyV2.Text>
                  ) : (
                    PLACEHOLDER
                  ),
              },
              {
                title: columnSetting.goodsSkuName.title,
                key: columnSetting.goodsSkuName.key,
                sort: true,
              },
              skuGoodsNoColumn,
              {
                title: columnSetting.goodsName.title,
                key: columnSetting.goodsName.key,
                sort: true,
                render: (_, record) => {
                  return (
                    <TypographyV2.Text className="whitespace-pre">
                      {record?.goodsName}
                    </TypographyV2.Text>
                  );
                },
              },
              {
                title: columnSetting.goodsShortName.title,
                key: columnSetting.goodsShortName.key,
                sort: true,
              },
              {
                title: columnSetting.skuBarcode.title,
                key: columnSetting.skuBarcode.key,
                sort: true,
              },
              {
                title: columnSetting.referenceCost.title,
                key: columnSetting.referenceCost.key,
                width: 120,
                sort: true,
                render: (_: string, record) => {
                  const { referenceCost, id } = record || {};
                  return (
                    <TypographyV2.Text>
                      {referenceCost || PLACEHOLDER}
                      {id === hoveredRowId
                        ? getEditCostPriceModal(record)
                        : null}
                    </TypographyV2.Text>
                  );
                },
              },
              {
                title: columnSetting.quantityNo.title,
                key: columnSetting.quantityNo.key,
                render: (value: number) => {
                  return value ? value : 0;
                },
              },
              {
                title: columnSetting.basicSellingPrice.title,
                key: columnSetting.basicSellingPrice.key,
              },
              {
                title: columnSetting.basicSellingPriceAmount.title,
                key: columnSetting.basicSellingPriceAmount.key,
              },
              {
                title: columnSetting.sellableQuantityNo.title,
                key: columnSetting.sellableQuantityNo.key,
                render: (value: number) => {
                  return value ? value : 0;
                },
                width: 120,
              },
              {
                title: columnSetting.stockDeliver.title,
                key: columnSetting.stockDeliver.key,
                render: (value: number) => {
                  return value ? value : 0;
                },
              },
              {
                title: columnSetting.stockPurchaseWayBalance.title,
                key: columnSetting.stockPurchaseWayBalance.key,
                tooltips:
                  '已确认状态的采购订单中待入库数之和，待入库数<0时当0处理（超入）',
              },
              {
                title: columnSetting.stockTransferWayBalance.title,
                key: columnSetting.stockTransferWayBalance.key,
                tooltips:
                  '已确认的调拨出库单中待入库数之和，待入库数=出库数量-已入库数量，待入库数<0时当0处理（超入）',
              },
              {
                title: columnSetting.stockReturnWayBalance.title,
                key: columnSetting.stockReturnWayBalance.key,
                tooltips: '已审核且待收货的售后单中申请数量之和',
              },
              {
                width: 'number',
                title: columnSetting.salesOneDay.title,
                key: columnSetting.salesOneDay.key,
                tooltips:
                  '按订单付款时间统计，存在1天延迟（不包含今天新增的订单）',
              },
              {
                width: 'number',
                title: columnSetting.salesSevenDay.title,
                key: columnSetting.salesSevenDay.key,
                tooltips:
                  '按订单付款时间统计，存在1天延迟（不包含今天新增的订单）',
              },
              {
                width: 'number',
                title: columnSetting.salesThirtyDay.title,
                key: columnSetting.salesThirtyDay.key,
                tooltips:
                  '按订单付款时间统计前30天的订单，存在1天延迟（不包含今天新增的订单）',
              },
              {
                width: 'number',
                title: columnSetting.salesNinetyDay.title,
                key: columnSetting.salesNinetyDay.key,
                tooltips:
                  '按订单付款时间统计前90天的订单，存在1天延迟（不包含今天新增的订单）',
              },
              {
                width: 'number',
                title: columnSetting.salesTotal.title,
                key: columnSetting.salesTotal.key,
                tooltips:
                  '统计所有非已取消订单，存在1天延迟（不包含今天新增的订单）',
              },
              {
                width: 'remark',
                title: columnSetting.returnOneDay.title,
                key: columnSetting.returnOneDay.key,
                tooltips:
                  '按售后单审核时间统计退货/换货的数量，存在1天延迟（不包含今天新增的售后单）',
              },
              {
                width: 'remark',
                title: columnSetting.returnSevenDay.title,
                key: columnSetting.returnSevenDay.key,
                tooltips:
                  '按售后单审核时间统计前7天退货/换货的数量，存在1天延迟（不包含今天新增的售后单）',
              },
              {
                width: 'remark',
                title: columnSetting.returnThirtyDay.title,
                key: columnSetting.returnThirtyDay.key,
                tooltips:
                  '按售后单审核时间统计前30天退货/换货的数量，存在1天延迟（不包含今天新增的售后单）',
              },
              {
                width: 'remark',
                title: columnSetting.returnNinetyDay.title,
                key: columnSetting.returnNinetyDay.key,
                tooltips:
                  '按售后单审核时间统计前90天退货/换货的数量，存在1天延迟（不包含今天新增的售后单）',
              },
              {
                width: 'remark',
                title: columnSetting.returnTotal.title,
                key: columnSetting.returnTotal.key,
                tooltips:
                  '按售后单审核时间统计所有退货/换货的数量，存在1天延迟（不包含今天新增的售后单）',
              },

              actionColumn,
            ] as TableColumnType<BasicGoodsPageSkuDTO>[];
          }
          default: {
            return [];
          }
        }
      }
      default: {
        return [];
      }
    }
  }, [
    selectedDimension,
    visualAngle,
    spuGoodsNoColumn,
    openTaxRate,
    fieldCustomColumns,
    actionColumn,
    hoveredRowId,
    getEditCostPriceModal,
    handleConfirmPackage,
    skuGoodsNoColumn,
    customFormulaColumns,
    openTab,
  ]);

  const searchColumns = useMemo((): FormItemConfigDTO[] => {
    return [
      {
        key: 'selectedDimension',
        type: 'segmented',
        fieldProps: {
          options: selectedDimensionOptions,
          onChange: onSelectedDimensionChange,
          value: selectedDimension,
          block: true,
        },
        settingsConfig: {
          label: '查询维度',
          ignore: true,
        },
        colProps: {
          className: styles.segmentedControl,
        },
      },
      ...(selectedDimension === SelectedDimension.按规格
        ? [
            {
              formItemProps: {
                label: '规格编码',
                name: 'goodsSkuNoList',
              },
              key: 'goodsSkuNoList',
              type: 'batchInput',
              fieldProps: {
                placeholder: '请输入规格编码',
                allowClear: true,
              },
            },
            {
              formItemProps: {
                label: '规格名称',
                name: 'goodsSkuName',
              },
              key: 'goodsSkuName',
              type: 'input',
              fieldProps: {
                placeholder: '请输入规格名称',
                allowClear: true,
              },
            },
          ]
        : []),
      {
        formItemProps: {
          label: '商品编码',
          name: 'goodsNo',
        },
        key: 'goodsNo',
        type: 'batchInput',
        fieldProps: {
          placeholder: '请输入商品编码',
          allowClear: true,
        },
      },
      {
        formItemProps: {
          label: '商品名称',
          name: 'goodsName',
        },
        key: 'goodsName',
        type: 'input',
        fieldProps: {
          placeholder: '请输入商品名称',
          allowClear: true,
        },
      },
      {
        formItemProps: {
          label: '商品简名',
          name: 'goodsShortName',
        },
        key: 'goodsShortName',
        type: 'input',
        fieldProps: {
          placeholder: '请输入商品简名',
          allowClear: true,
        },
      },
      {
        formItemProps: {
          label: 'ISBN',
          name: 'isbns',
        },
        key: 'isbns',
        type: 'batchInput',
        fieldProps: {
          placeholder: '请输入ISBN',
          allowClear: true,
        },
      },
      {
        formItemProps: {
          label: '图书名称',
          name: 'bookName',
        },
        key: 'bookName',
        type: 'input',
        fieldProps: {
          placeholder: '请输入图书名称',
          allowClear: true,
        },
      },
      {
        type: 'apiSelect',
        key: 'publisherIdList',
        formItemProps: {
          label: '出版社',
          name: 'publisherIdList',
        },
        fieldProps: {
          placeholder: '请选择出版社',
          allowClear: true,
          mode: 'multiple',
          request: bossBookPublisherSelectInput,
        },
      },
      {
        key: 'bookCategoryId',
        formItemProps: {
          label: '选品市场分类',
          name: 'bookCategoryId',
        },
        renderFormItem: () => <GoodsCategoryCascader showSearch />,
      },
      {
        formItemProps: {
          label: '商品类型',
          name: 'goodsTypeId',
        },
        key: 'goodsTypeId',
        type: 'apiSelect',
        fieldProps: {
          placeholder: '请选择商品类型',
          allowClear: true,
          allowSearch: false,
          mode: 'multiple',
          params: {
            filterNotEnable: 1,
          },
          request: bossGoodsSpuTypeTenantRelationQuery,
        },
      },
      {
        formItemProps: {
          label: '商品标签',
          name: 'productTagIds',
        },
        key: 'productTagIds',
        type: 'goodsTagSelect',
      },
      {
        formItemProps: {
          label: '商品品牌',
          name: 'brandIds',
        },
        key: 'brandIds',
        type: 'apiSelect',
        fieldProps: {
          allowClear: true,
          mode: 'multiple',
          searchKey: 'brandName',
          request: basicBrandListTenantBrand,
          fieldNames: { label: 'brandName', value: 'id' },
        },
      },
      {
        key: 'supplierIds',
        type: 'supplierTableSelect',
        fieldProps: {
          allowClear: true,
          mode: 'multiple',
        },
        formItemProps: {
          label: '供应商',
          name: 'supplierIds',
        },
      },
      {
        type: 'select',
        key: 'priceControlStatus',
        formItemProps: {
          label: '分销控价',
          name: 'priceControlStatus',
        },
        fieldProps: {
          options: [
            { label: '有控价', value: DistributionPriceControl['有控价'] },
            { label: '无控价', value: DistributionPriceControl['无控价'] },
          ],
        },
      },
      {
        type: 'input',
        key: 'goodsRemarks',
        formItemProps: {
          label: '商品备注',
          name: 'goodsRemarks',
        },
      },
      ...(selectedDimension === SelectedDimension.按规格
        ? [
            {
              key: 'selfSkuStockSync',
              type: 'select',
              formItemProps: {
                label: '库存同步状态',
                name: 'selfSkuStockSync',
              },
              fieldProps: {
                options: [
                  { label: '未开启', value: false },
                  { label: '已开启', value: true },
                ],
              },
            },
          ]
        : []),
      {
        type: 'select',
        key: 'enable',
        formItemProps: {
          label: '状态',
          name: 'enable',
          initialValue: 1,
        },
        fieldProps: {
          options: [
            { label: '停用', value: 0 },
            { label: '启用', value: 1 },
          ],
        },
      },
      {
        type: 'select',
        key: 'createSources',
        formItemProps: {
          label: '创建来源',
          name: 'createSources',
        },
        fieldProps: {
          mode: 'multiple',
          maxTagCount: 'responsive',
          options: createSourceOptions,
        },
      },
      {
        type: 'rangePicker',
        key: 'gmtCreate',
        formItemProps: {
          label: '创建时间',
          name: 'gmtCreate',
        },
        fieldProps: {
          fieldNames: {
            start: 'gmtCreateMin',
            end: 'gmtCreateMax',
          },
          startFormat: 'YYYY-MM-DD 00:00:00',
          endFormat: 'YYYY-MM-DD 23:59:59',
        },
      },
      ...(selectedDimension === SelectedDimension.按商品
        ? [
            {
              key: 'hasMainPic',
              type: 'select',
              formItemProps: { name: 'hasMainPic', label: '有无主图' },
              fieldProps: {
                placeholder: '请选择',
                options: enumToOptions(HaveOrNotEnum),
              },
            },
            {
              key: 'hasDetailPic',
              type: 'select',
              formItemProps: { name: 'hasDetailPic', label: '有无详情图' },
              fieldProps: {
                placeholder: '请选择',
                options: enumToOptions(HaveOrNotEnum),
              },
            },
          ]
        : []),
      ...(visualAngle === 'base' ? fieldCustomSearchColumns : []),
    ];
  }, [
    fieldCustomSearchColumns,
    onSelectedDimensionChange,
    selectedDimension,
    styles.segmentedControl,
    visualAngle,
  ]);

  return {
    tableRef,
    selectedDimension,
    columns,
    searchColumns,
    customFormulaColumns,
    onDelete,
    reloadTable,
    reloadCustomFormulaColumns,
  };
};

const useStyles = createStyles(({ css }) => ({
  segmentedControl: css`
    .ant-col.ant-form-item-control {
      max-width: initial !important;
    }
  `,
}));
