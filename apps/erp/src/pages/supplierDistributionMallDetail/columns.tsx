import {
  ControlPriceDetailModal,
  ShippingRulesModal,
  type MarketQueryCheckableItem,
  type MarketQueryListData,
  type MarketQueryPopoverItem,
} from '@/components/biz';
import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import {
  Flex,
  GoodsImage,
  IconList,
  SysTooltip,
  TableOperationGroup,
  Tag,
  Typography,
  useAuthCheck,
  type IconListData,
  type TableColumnType,
} from '@slt/base-ui';
import {
  defaultDateFormat,
  enumTransformMap,
  getValidatedValue,
  type CommonRecord,
} from '@slt/base-utils';
import {
  GoodsCodeWithTag,
  type BizTableRef,
  type QueryFormListItem,
} from '@slt/biz-ui';
import {
  basicGoodsPriceControlDetailByIdV2,
  bmsMarketCommonSupplierList,
  bossBookPublisherSelectInput,
  MarketGoodsSupplierStatus,
  SupplierListType,
  type BasicTagVO,
  type DistributionMallSkuVO,
  type DistributionMallSpuVO,
  type DistributionPriceExtension,
  type MarketGoodsSpuInMallVO,
  type PlatformVO,
} from '@slt/services';
import { GoodsCombineType } from '@slt/utils';
import { DistributionTypeEnum, PLACEHOLDER } from '@slt/utils';
import { isNil } from 'lodash-es';
import {
  useMemo,
  type ReactElement,
  type ReactNode,
  type RefObject,
} from 'react';
import { OfflineGoodsModal } from '../goodsStoreInfo/components/OfflineGoodsModal';
import { SettingSelectionRules } from '../goodsStoreInfo/components/SettingSelectionRules';
import { SettingVisibleRules } from '../goodsStoreInfo/components/SettingVisibleRules';
import {
  selectionTypeMap,
  visibleRangeMap,
  VisibleTypeEnum,
  visibleTypeMap,
} from '../goodsStoreInfo/utils/enum';

const renderPlatformIcons = (
  data: Array<PlatformVO> | undefined,
): ReactNode => {
  if (!data?.length) {
    return PLACEHOLDER;
  }

  const list = data.map(
    (r): IconListData => ({ src: r.logo, key: r.code, label: r.name }),
  );
  return <IconList list={list} borderRadius={16} iconSize={16} />;
};

export const useSpuTableColumns = (p: {
  tableRef: RefObject<BizTableRef<DistributionMallSpuVO>>;
  canSortGoods: boolean;
  canOfflineGoods: boolean;
  renderToppingNode: (record: DistributionMallSpuVO) => ReactElement;
}) => {
  const { tableRef, canSortGoods, canOfflineGoods, renderToppingNode } = p;

  const { openTab } = useOpenTab();
  const { checkAuth } = useAuthCheck();

  const columns = useMemo((): Array<TableColumnType<DistributionMallSpuVO>> => {
    return [
      {
        title: '主图',
        key: 'mainFirstImg',
        render: (mainFirstImg?: string) => {
          return mainFirstImg ? (
            <GoodsImage src={mainFirstImg} size="small" />
          ) : (
            PLACEHOLDER
          );
        },
      },
      {
        title: '商品编码',
        key: 'platformDistributionSpuNo',
        render: (platformDistributionSpuNo: string, record) => {
          return (
            <Flex align="center">
              <GoodsCodeWithTag
                text={platformDistributionSpuNo}
                distributionTagOnly
                textProps={{
                  ellipsis: true,
                }}
                distributionType={
                  record.isDistribution
                    ? DistributionTypeEnum.Distribution
                    : DistributionTypeEnum.Owned
                }
                combineType={record.type as GoodsCombineType}
              />
            </Flex>
          );
        },
      },
      { title: '资料名称', key: 'platformDistributionSpuName' },
      {
        title: '官方标签',
        key: 'tagList',
        render: (tagList?: Array<BasicTagVO>) => {
          return tagList?.length
            ? tagList.map((r) => r.tagName).join('、')
            : PLACEHOLDER;
        },
      },
      { title: '库存', key: 'stock' },
      { title: '官方类目', key: 'categoryName' },
      { title: 'ISBN', key: 'isbn' },
      { title: '图书名称', key: 'bookName' },
      { title: '定价', key: 'pricingPrice' },
      { title: '出版社', key: 'publisherName' },
      {
        title: '资料完善',
        key: 'platformDataCompleteList',
        width: 'remark',
        render: (platformDataCompleteList?: Array<PlatformVO>) => {
          return renderPlatformIcons(platformDataCompleteList);
        },
      },
      {
        title: '禁售平台',
        key: 'platformProhibitList',
        width: 'remark',
        render: (platformProhibitList?: Array<PlatformVO>) => {
          return renderPlatformIcons(platformProhibitList);
        },
      },
      {
        title: '可见规则',
        key: 'visibleRuleType',
        width: 120,
        render: (_, record) => {
          const {
            platformDistributionSpuId,
            visibleRuleType,
            visibleRuleSubType,
          } = record;

          if ((visibleRuleType ?? 0) <= 0) {
            return PLACEHOLDER;
          }

          let text: string | undefined;

          if (
            Number(visibleRuleType) === Number(VisibleTypeEnum.AllDistributor)
          ) {
            text = visibleTypeMap.find(
              (item) => Number(item.value) === Number(visibleRuleType),
            )?.label;
          } else if (!isNil(visibleRuleSubType)) {
            text = visibleRangeMap.find(
              (item) => Number(item.value) === Number(visibleRuleSubType),
            )?.label;
          }

          const hasAuth = checkAuth('707');

          return (
            <SettingVisibleRules
              trigger={
                <Typography.Link title={text}>
                  {getValidatedValue(text)}
                </Typography.Link>
              }
              id={platformDistributionSpuId}
              disabled={!hasAuth}
              tableRef={tableRef}
            />
          );
        },
      },
      {
        title: '选品规则',
        key: 'selectRuleType',
        width: 120,
        render: (_, record) => {
          const { platformDistributionSpuId, selectRuleType } = record;

          if ((selectRuleType ?? 0) <= 0) {
            return PLACEHOLDER;
          }

          const text = selectionTypeMap.find(
            (item) => Number(item.value) === Number(selectRuleType),
          )?.label;

          const hasAuth = checkAuth('708');

          return (
            <SettingSelectionRules
              trigger={
                <Typography.Link title={text}>
                  {getValidatedValue(text)}
                </Typography.Link>
              }
              id={platformDistributionSpuId}
              disabled={!hasAuth}
              tableRef={tableRef}
            />
          );
        },
      },
      { title: '所属供应商', key: 'supplierName' },
      {
        title: '供货状态',
        key: 'supplierStatus',
        render: (supplierStatus?: number) => {
          return supplierStatus
            ? enumTransformMap(MarketGoodsSupplierStatus)[supplierStatus]
            : PLACEHOLDER;
        },
      },
      { title: '供应商库存 (SPU)', key: 'supplierStock', width: 'remark' },
      {
        title: '运费收入模板',
        key: 'shippingTemplateName',
        render: (_, record) => {
          const { shippingTemplateName, shippingTemplateId } = record;

          return shippingTemplateId ? (
            <ShippingRulesModal
              templateId={shippingTemplateId}
              trigger={
                <Typography.Link>
                  {getValidatedValue(shippingTemplateName)}
                </Typography.Link>
              }
            />
          ) : (
            getValidatedValue(shippingTemplateName)
          );
        },
      },
      {
        title: '供应商运费模板',
        key: 'supplierShippingTemplate',
        render: (_, record) => {
          const { supplierShippingTemplate, supplierShippingTemplateId } =
            record;

          if (!supplierShippingTemplateId) {
            return null;
          }

          return (
            <ShippingRulesModal
              templateId={supplierShippingTemplateId}
              trigger={
                <Typography.Link>{supplierShippingTemplate}</Typography.Link>
              }
            />
          );
        },
      },
      {
        title: '分销控价',
        key: 'priceControlStatus',
        titleRender: (title) => {
          return (
            <Flex gap={4}>
              <Typography.Text>{title}</Typography.Text>
              <SysTooltip title="仅支持对自有商品设置控价，分销商品将取实际发货供应商的控价信息。平台订单破价后，将打上【破价】标签，可以在【订单处理-管理控价商品】设置订单处理规则" />
            </Flex>
          );
        },
        render: (value: number, record) => {
          return value ? (
            <ControlPriceDetailModal
              apiHandler={basicGoodsPriceControlDetailByIdV2}
              id={record.goodsSpuId}
            />
          ) : null;
        },
      },
      { title: '上架时间', key: 'onlineTime', width: 'time' },
      {
        title: '操作',
        key: 'opts',
        width: 'time',
        fixed: 'right',
        render: (_, record) => {
          return (
            <TableOperationGroup
              operationList={[
                {
                  label: renderToppingNode(record),
                  key: '置顶',
                  show: canSortGoods,
                },
                {
                  label: (
                    <Typography.Link
                      onClick={() => {
                        openTab(routerMap.goodsStoreInfoEdit.route, {
                          search: { id: record.platformDistributionSpuId },
                        });
                      }}
                    >
                      编辑
                    </Typography.Link>
                  ),
                  key: '编辑',
                  show: true,
                  authId: '77',
                },
                {
                  label: (
                    <OfflineGoodsModal
                      trigger={<Typography.Link>下架</Typography.Link>}
                      id={record.platformDistributionSpuId}
                      tableRef={tableRef}
                    />
                  ),
                  key: '下架',
                  show: canOfflineGoods,
                },
              ]}
            />
          );
        },
      },
    ];
  }, [
    canOfflineGoods,
    canSortGoods,
    checkAuth,
    openTab,
    renderToppingNode,
    tableRef,
  ]);

  return columns;
};

export const getSkuTableColumns = (p: {
  openTab: ReturnType<typeof useOpenTab>['openTab'];
}): Array<TableColumnType<DistributionMallSkuVO>> => {
  const { openTab } = p;

  const getLevelPrice = (
    level: number,
    list: Array<DistributionPriceExtension> | undefined,
  ) => {
    const value = list?.find(
      (r) => r.extensionKey === `L${level}`,
    )?.extensionValue;
    return !isNil(value) ? value : PLACEHOLDER;
  };

  return [
    {
      title: '规格图',
      key: 'goodsSkuImg',
      render: (goodsSkuImg?: string) => {
        return goodsSkuImg ? (
          <GoodsImage src={goodsSkuImg} size="small" />
        ) : (
          PLACEHOLDER
        );
      },
    },
    {
      title: '商品编码',
      key: 'platformDistributionSpuNo',
      render: (platformDistributionSpuNo: string | undefined, record) => {
        return (
          <Flex align="center">
            <GoodsCodeWithTag
              text={platformDistributionSpuNo}
              distributionTagOnly
              textProps={{
                ellipsis: true,
              }}
              distributionType={
                record.isDistribution
                  ? DistributionTypeEnum.Distribution
                  : DistributionTypeEnum.Owned
              }
              combineType={record.type as GoodsCombineType}
            />
          </Flex>
        );
      },
    },
    { title: '资料名称', key: 'platformDistributionSpuName' },
    { title: '规格编码', key: 'platformDistributionSkuNo' },
    { title: '规格名称', key: 'platformDistributionSkuName' },
    { title: '官方类目', key: 'categoryName', width: 'remark' },
    { title: '所属供应商', key: 'supplierName', width: 'remark' },
    {
      title: '供货状态',
      key: 'supplierStatus',
      width: 'remark',
      render: (supplierStatus?: number) => {
        return supplierStatus
          ? enumTransformMap(MarketGoodsSupplierStatus)[supplierStatus]
          : PLACEHOLDER;
      },
    },
    { title: '供应商库存 (SKU)', key: 'supplierStock', width: 'remark' },
    { title: '收入运费模板', key: 'shippingTemplateName', width: 'remark' },
    {
      title: '供应商运费模板',
      key: 'supplierShippingTemplate',
      width: 'remark',
    },
    {
      title: '分销控价',
      key: 'priceControlStatus',
      width: 'remark',
      render: (priceControlStatus: boolean | undefined, record): ReactNode => {
        if (!priceControlStatus || !record.platformDistributionSpuId) {
          return PLACEHOLDER;
        }

        return (
          <ControlPriceDetailModal
            apiHandler={basicGoodsPriceControlDetailByIdV2}
            id={record.goodsSpuId}
          />
        );
      },
    },
    { title: '库存', key: 'stock', width: 'remark' },
    { title: '重量 (kg)', key: 'weight', width: 'remark' },
    { title: '成本价 (元)', key: 'costPrice', width: 'remark' },
    { title: '最低售价 (元)', key: 'lowestPrice', width: 'remark' },
    { title: '标准售价 (元)', key: 'standardPrice', width: 'remark' },
    {
      title: '基础分销价 (元)',
      key: 'basicDistributionPrice',
      width: 'remark',
    },
    {
      title: '1 级分销价 (元)',
      key: 'L1',
      width: 'remark',
      render: (_, record): ReactNode => {
        const { platformDistributionPriceExtensionDTOList } = record;
        return getLevelPrice(1, platformDistributionPriceExtensionDTOList);
      },
    },
    {
      title: '2 级分销价 (元)',
      key: 'L2',
      width: 'remark',
      render: (_, record): ReactNode => {
        const { platformDistributionPriceExtensionDTOList } = record;
        return getLevelPrice(2, platformDistributionPriceExtensionDTOList);
      },
    },
    {
      title: '3 级分销价 (元)',
      key: 'L3',
      width: 'remark',
      render: (_, record): ReactNode => {
        const { platformDistributionPriceExtensionDTOList } = record;
        return getLevelPrice(3, platformDistributionPriceExtensionDTOList);
      },
    },
    {
      title: '4 级分销价 (元)',
      key: 'L4',
      width: 'remark',
      render: (_, record): ReactNode => {
        const { platformDistributionPriceExtensionDTOList } = record;
        return getLevelPrice(4, platformDistributionPriceExtensionDTOList);
      },
    },
    {
      title: '5 级分销价 (元)',
      key: 'L5',
      width: 'remark',
      render: (_, record): ReactNode => {
        const { platformDistributionPriceExtensionDTOList } = record;
        return getLevelPrice(5, platformDistributionPriceExtensionDTOList);
      },
    },
    { title: '上架时间', key: 'onlineTime', width: 'time' },
    {
      title: '操作',
      key: 'opts',
      fixed: 'right',
      width: 'remark',
      render: (_, record) => {
        return (
          <TableOperationGroup
            operationList={[
              {
                label: (
                  <Typography.Link
                    onClick={() => {
                      openTab(routerMap.goodsStoreInfoEdit.route, {
                        search: { id: record.platformDistributionSpuId },
                      });
                    }}
                  >
                    编辑
                  </Typography.Link>
                ),
                key: '编辑',
                show: true,
                authId: '77',
              },
            ]}
          />
        );
      },
    },
  ];
};

export const getSortTopGoodsTableColumns = (p: {
  renderUnpinNode: (record: MarketGoodsSpuInMallVO) => ReactElement;
}): Array<TableColumnType<CommonRecord>> => {
  const { renderUnpinNode } = p;

  return [
    {
      title: '主图',
      key: 'mainFirstImg',
      render: (mainFirstImg?: string) => {
        return <GoodsImage src={mainFirstImg} size="small" />;
      },
    },
    {
      title: '商品编码',
      key: 'platformDistributionSpuNo',
      width: 'action',
      render: (platformDistributionSpuNo: string, record) => {
        return (
          <Flex align="center">
            <GoodsCodeWithTag
              text={platformDistributionSpuNo}
              distributionTagOnly
              textProps={{
                ellipsis: true,
              }}
              distributionType={
                record.isDistribution
                  ? DistributionTypeEnum.Distribution
                  : DistributionTypeEnum.Owned
              }
              combineType={record.type as GoodsCombineType}
            />
          </Flex>
        );
      },
    },
    {
      title: '资料名称',
      key: 'platformDistributionSpuName',
      width: 'action',
    },
    {
      title: '上架时间',
      key: 'onlineTime',
      width: 'time',
    },
    {
      title: '操作',
      key: 'opts',
      render: (_, record) => {
        return (
          <TableOperationGroup
            operationList={[
              {
                label: renderUnpinNode(record),
                key: '取消置顶',
                show: true,
              },
            ]}
          />
        );
      },
    },
  ];
};

export const getQueryFormList = (
  dimension: 'spu' | 'sku',
): Array<QueryFormListItem> => {
  const spuItems: Array<QueryFormListItem> = [
    {
      type: 'batchInput',
      formItemProps: { label: 'ISBN', name: 'isbnList' },
    },
    {
      type: 'apiSelect',
      formItemProps: {
        label: '出版社',
        name: 'publisherId',
      },
      fieldProps: {
        placeholder: '请选择出版社',
        allowClear: true,
        request: bossBookPublisherSelectInput,
      },
    },
    {
      type: 'rangePicker',
      formItemProps: { label: '上架时间', name: 'onlineTime' },
      fieldProps: {
        needMinDate: true,
        format: defaultDateFormat.time,
        fieldNames: {
          start: 'startOnlineTime',
          end: 'endOnlineTime',
        },
        showTime: true,
        allowClear: true,
      },
    },
  ];
  const skuItems: Array<QueryFormListItem> = [
    {
      type: 'input',
      formItemProps: { label: '规格名称', name: 'platformDistributionSkuName' },
    },
  ];

  return [
    {
      type: 'batchInput',
      formItemProps: {
        label: '商品编码',
        name: 'platformDistributionSpuNoList',
      },
    },
    {
      type: 'input',
      formItemProps: { label: '资料名称', name: 'platformDistributionSpuName' },
    },
    {
      type: 'batchInput',
      formItemProps: {
        label: '规格编码',
        name: 'platformDistributionSkuNoList',
      },
    },
    ...(dimension === 'spu' ? spuItems : []),
    ...(dimension === 'sku' ? skuItems : []),
    {
      type: 'supplierSelect',
      formItemProps: { label: '供应商名称', name: 'supplierTenantId' },
      fieldProps: {
        request: bmsMarketCommonSupplierList,
        searchKey: 'supplierName',
        params: {
          supplierListType: SupplierListType.CooperationSuppliers,
        },
        allowClear: true,
        placeholder: '请选择供应商',
      },
    },
    {
      type: 'select',
      formItemProps: { label: '是否组合', name: 'type' },
      fieldProps: {
        options: [
          { label: '是', value: GoodsCombineType.组合 },
          { label: '否', value: GoodsCombineType.普通 },
        ],
      },
    },
  ];
};

export const getMarketQueryList = (p: {
  dimension: 'spu' | 'sku';
  supplierStatus: Array<MarketQueryCheckableItem>;
  basicTagList?: Array<MarketQueryCheckableItem>;
  dataCompletePlatformList?: Array<MarketQueryCheckableItem>;
  salePlatformList?: Array<MarketQueryCheckableItem>;
}): Array<MarketQueryListData> => {
  const {
    dimension,
    supplierStatus,
    basicTagList,
    dataCompletePlatformList,
    salePlatformList,
  } = p;
  const spuGeneralItems: Array<MarketQueryListData> = [
    ...(basicTagList?.length
      ? ([
          {
            type: 'default',
            label: '官方标签',
            name: 'tagIdList',
            defaultLabel: '不限',
            items: basicTagList,
          },
        ] as Array<MarketQueryListData>)
      : []),
    ...(dataCompletePlatformList?.length
      ? ([
          {
            type: 'default',
            label: '资料完善',
            name: 'platformDataComplete',
            defaultLabel: '不限',
            mode: 'single',
            items: dataCompletePlatformList,
          },
        ] as Array<MarketQueryListData>)
      : []),
    ...(salePlatformList?.length
      ? ([
          {
            type: 'popover',
            label: '售卖平台',
            items: [
              {
                label: '可售平台',
                name: 'platformSaleType',
                options: salePlatformList,
              },
              {
                label: '禁售平台',
                name: 'platformProhibitType',
                options: salePlatformList,
              },
            ],
          },
        ] as Array<MarketQueryListData>)
      : []),
  ];

  const spuMoreItems: Array<MarketQueryPopoverItem> = [
    // {
    //   label: '是否包邮',
    //   name: 'coverFareStatus',
    //   options: enumTransformArray(CoverFareStatus),
    // },
    {
      label: '有无详情图',
      name: 'hasDetailImg',
      options: [
        { label: '有', value: 1 },
        { label: '无', value: 0 },
      ],
    },
    // {
    //   label: '有无版权页',
    //   name: 'hasCopyrightImg',
    //   options: [
    //     { label: '有', value: 1 },
    //     { label: '无', value: 0 },
    //   ],
    // },
    // {
    //   label: '有无资料包',
    //   name: '有无资料包',
    //   options: [
    //     { label: '有', value: 1 },
    //     { label: '无', value: 0 },
    //   ],
    // },
  ];

  return [
    ...(dimension === 'spu' ? spuGeneralItems : []),
    {
      type: 'popover',
      label: '更多条件',
      items: [
        {
          label: '供货状态',
          name: 'supplierStatus',
          options: supplierStatus,
        },
        {
          label: '是否控价',
          name: 'priceControlStatus',
          options: [
            { label: '有控价', value: 1 },
            { label: '无控价', value: 0 },
          ],
        },
        ...(dimension === 'spu' ? spuMoreItems : []),
      ],
    },
  ];
};
