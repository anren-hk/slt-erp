import { useOpenTab } from '@/hooks/useOpenTab';
import { useTabRefresh } from '@/hooks/useTabRefresh';
import { routerMap } from '@/router/routerMap';
import { useTabSearchParams } from '@/store/system';
import type { CollectionProps, IOption, TableColumnType } from '@slt/base-ui';
import {
  Flex,
  GoodsImage,
  inputNumberProps,
  SysTooltip,
  Typography,
  TypographyV2,
} from '@slt/base-ui';
import { type CommonRecord } from '@slt/base-utils';
import { type QueryFormListItem } from '@slt/biz-ui';
import { useMutation } from '@slt/net-query';
import {
  bossBookPublisherSelectInputAll,
  inventoryConfigWarehouseModeQuery,
  inventoryConfigWarehouseModeSet,
  inventoryInfoTotalData,
  type SpecificationDimensionParams,
  type SpecificationDimensionTableListDTO,
  type SummaryDataType,
  type WarehouseModeDataListType,
} from '@slt/services';

import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  EnableNumberEnum,
  EnableOptions,
  enumToOptions,
  WarehouseTypeEnum,
  type CommonSelectEnum,
  type CommonSelectEnumString,
} from '@slt/utils';
import {
  AngleView,
  NumberFilterType,
  type DisplayedColumns,
  type SearchType,
  type TabSearchWithNumberFilter,
} from './types';

import {
  GoodsSkuDistributionType,
  InventoryLink,
  MultiSupplierModal,
  type SkuMultiSupplierInfo,
} from '@/components/biz';
import { authIdsMap } from '@/constants/authIds';
import { useTableColumnAndData } from './useTableColumnAndData';
import { CategoryTreeTypeEnum } from '@/constants/common';
import { useNavigateTabSearchParams } from '@/hooks/bizHooks';
import { isNil, reject } from 'lodash-es';
import { getNumberFilterTypeOptionsWithDisabled } from '../inventoryQuery/utils';

/**仓库数量限制 */
const WAREHOUSENUMLIMT = 5;

export const useInventoryWarehouseQuery = () => {
  const [visualAngle, setVisualAngle] = useState<AngleView>(
    AngleView['横向库存'],
  );
  const [currentWarehouseMode, setCurrentWarehouseMode] =
    useState<boolean>(false);

  const [showExpandButton, setShowExpandButton] = useState(true);
  const [summaryData, setSummaryData] = useState<SummaryDataType>({});
  const [warehouseNameList, setWarehouseNameList] =
    useState<DisplayedColumns[]>();

  const { openTab } = useOpenTab();
  const { tableRef, form, tabSearch } = useNavigateTabSearchParams<
    SpecificationDimensionTableListDTO,
    Omit<SpecificationDimensionParams, 'warehouseIdList'> & {
      warehouseIdList: CommonSelectEnum<string>[];
    }
  >();

  const searchParams = useTabSearchParams();
  const skuId = searchParams.get('skuId');
  const goodsSkuName = searchParams.get('goodsSkuName');
  const searchWarehouseId = searchParams.get('warehouseId');

  const getFormValues = useCallback(() => {
    // 1、获取当前选择、仓库分类、仓库类型
    const { warehouseCategoryId, warehouseType } = form.getFieldsValue();
    // 2、将值进行encodeURIComponent，独立处理每个字段
    const result: {
      warehouseCategoryId?: string;
      warehouseType?: string | number;
    } = {};

    if (warehouseCategoryId) {
      result.warehouseCategoryId = encodeURIComponent(
        JSON.stringify(warehouseCategoryId),
      );
    }

    if (!isNil(warehouseType)) {
      result.warehouseType = warehouseType;
    }

    return result;
  }, [form]);
  const getWarehouseTabSearchParams = useCallback(() => {
    const { warehouseCategoryId, warehouseType } = form.getFieldsValue();
    return {
      warehouseCategoryId,
      warehouseType,
    };
  }, [form]);

  const {
    goSystemConfiguration,
    getWarehouseColumns,
    dynamicColumns,
    dynamicTotalData,
  } = useTableColumnAndData({ getFormValues, getWarehouseTabSearchParams });

  const [numberFilterTypeOptions, setNumberFilterTypeOptions] = useState<
    IOption[]
  >(() => {
    const defaultValue = [NumberFilterType['不显示实际库存为0']];
    // 使用提取的函数来计算初始状态
    return getNumberFilterTypeOptionsWithDisabled(defaultValue);
  });

  const initialSearchValues = useMemo(() => {
    const values: SearchType = {
      goodsSkuIdList: skuId ? [{ value: skuId, label: goodsSkuName }] : [],
      warehouseIdList: [],
      warehouseType: WarehouseTypeEnum.实物仓,
      warehouseStatus: EnableNumberEnum.启用,
      numberFilterTypeList: [NumberFilterType['不显示实际库存为0']],
    };

    const {
      warehouseType = WarehouseTypeEnum.实物仓,
      warehouseCategoryId,
      warehouseStatus = EnableNumberEnum.启用,
      numberFilterTypeList,
    } = (tabSearch as SpecificationDimensionParams &
      TabSearchWithNumberFilter) || {};

    const newValues: SearchType = {
      ...values,
      warehouseType,
      warehouseCategoryId,
      warehouseStatus,
      numberFilterTypeList:
        numberFilterTypeList && numberFilterTypeList.length > 0
          ? numberFilterTypeList
          : values.numberFilterTypeList,
    };

    if (searchWarehouseId) {
      newValues.warehouseIdList = JSON.parse(
        decodeURIComponent(searchWarehouseId),
      ) as CommonSelectEnumString[];
    }

    return newValues;
  }, [skuId, goodsSkuName, searchWarehouseId, tabSearch]);

  /**
   * 根据跳转到分仓页面的参数，判断是否页面默认查询的时候携带参数
   * enable：商品状态
   * numberFilterType：实际库存
   */
  const isShowNumberFilterTypeAndEnable = useMemo(() => {
    const { goodsSkuIdList, warehouseIdList } = initialSearchValues;
    // 默认打开的页面（需要默认值）
    if (!goodsSkuIdList.length && !warehouseIdList.length) {
      return {
        enable: true,
        numberFilterType: NumberFilterType['不显示实际库存为0'],
      };
    } else {
      // 跳转过来的（不需要默认值）
      return {};
    }
  }, [initialSearchValues]);

  useTabRefresh({
    refreshFunc: () => {
      tableRef.current?.reload();
    },
  });

  const { mutate: getTotal } = useMutation(inventoryInfoTotalData);
  const { mutate: mutateInventoryConfigWarehouseModeSet } = useMutation(
    inventoryConfigWarehouseModeSet,
  );
  const { mutate: mutateInventoryConfigWarehouseModeQuery } = useMutation(
    inventoryConfigWarehouseModeQuery,
  );

  const getWarehouseMode = useCallback(async () => {
    const res = await mutateInventoryConfigWarehouseModeQuery();
    if (res.success) {
      setVisualAngle(res.data ? AngleView['横向库存'] : AngleView['纵向库存']);
      setShowExpandButton(res.data ? true : false);
    }
  }, [mutateInventoryConfigWarehouseModeQuery]);

  useEffect(() => {
    void getWarehouseMode();
  }, [getWarehouseMode]);

  // 当从 tabSearch 初始化表单值时，同步更新 numberFilterTypeOptions
  // 确保互斥禁用状态正确显示
  useEffect(() => {
    if (tabSearch) {
      const { numberFilterTypeList } = initialSearchValues || {};

      if (numberFilterTypeList?.length) {
        const updatedOptions =
          getNumberFilterTypeOptionsWithDisabled(numberFilterTypeList);
        setNumberFilterTypeOptions(updatedOptions);
      }
    }
  }, [initialSearchValues, tabSearch]);

  const nameOptions: CollectionProps['nameOptions'] = useMemo(() => {
    return [
      {
        type: 'input',
        formItemProps: {
          label: '快速查询',
          name: 'commonQuery',
        },
        fieldProps: {
          placeholder: `请输入商品名称/规格名称/商品编码/规格编码/ISBN查询`,
          allowClear: true,
        },
      },
      {
        type: 'batchInput',
        formItemProps: {
          label: 'ISBN',
          name: 'isbnList',
        },
        fieldProps: {
          placeholder: '请输入ISBN',
          allowClear: true,
          showConfig: false,
        },
      },
    ];
  }, []);

  const showSearchStock = useMemo(() => {
    return visualAngle === AngleView['横向库存']
      ? []
      : [
          {
            key: 'stock',
            type: 'rangeInputNumber',
            fieldProps: {
              fieldNames: {
                start: 'stockMin',
                end: 'stockMax',
              },
              min: 0,
              ...inputNumberProps.int,
            },
            formItemProps: {
              label: '实际库存',
              name: 'stock',
            },
          },
          {
            key: 'availableStock',
            type: 'rangeInputNumber',
            fieldProps: {
              fieldNames: {
                start: 'canSaleStockMin',
                end: 'canSaleStockMax',
              },
              min: 0,
              ...inputNumberProps.int,
            },
            formItemProps: {
              label: '可销售库存',
              name: 'availableStock',
            },
          },
        ];
  }, [visualAngle]);

  const onValuesChange = useCallback(
    (values: Partial<SpecificationDimensionParams>) => {
      if ('numberFilterTypeList' in values) {
        // 获取表单中所有已选择的值（包括之前已选择的其他值）
        const allFormValues = form.getFieldsValue() as unknown as SearchType;
        const selectedValue = allFormValues.numberFilterTypeList;
        const updatedOptions =
          getNumberFilterTypeOptionsWithDisabled(selectedValue);
        setNumberFilterTypeOptions(updatedOptions);
      }
    },
    [form],
  );

  // 处理表单重置，同步更新 numberFilterTypeOptions
  const onReset = useCallback(() => {
    const defaultValue = [NumberFilterType['不显示实际库存为0']];
    const resetOptions = getNumberFilterTypeOptionsWithDisabled(defaultValue);
    setNumberFilterTypeOptions(resetOptions);
  }, []);

  // 横向库存查询不需要（实际库存、可销售库存）条件
  const searchColumns: QueryFormListItem[] = useMemo(() => {
    return [
      {
        type: 'collection',
        key: 'commonQueryCollection',
        settingsConfig: {
          label: '快速查询',
          groupFields: nameOptions?.map((el) => el?.formItemProps?.name),
        },
        fieldProps: {
          nameOptions: nameOptions,
        },
      },
      {
        key: 'warehouseIdList',
        type: 'warehouseTableSelect',
        fieldProps: {
          mode: 'multiple',
          allowClear: true,
          labelInValue: true,
        },
        formItemProps: {
          label: '仓库',
          name: 'warehouseIdList',
        },
      },
      {
        type: 'goodsTableSelect',
        key: 'goodsSkuIdList',
        fieldProps: {
          showDisabled: true,
          labelInValue: true,
          fieldNames: { value: 'id' },
          acceptGoodsTabs: [GoodsSkuDistributionType['商品']],
        },
        formItemProps: { label: '商品', name: 'goodsSkuIdList' },
      },
      {
        type: 'select',
        key: 'numberFilterType',
        fieldProps: {
          mode: 'multiple',
          allowClear: true,
          maxTagCount: 'responsive',
          options: numberFilterTypeOptions,
        },
        formItemProps: {
          label: '数量过滤',
          name: 'numberFilterTypeList',
        },
      },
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
          showConfig: false,
        },
      },
      {
        formItemProps: {
          label: '商品编码',
          name: 'goodsSpuNoList',
        },

        key: 'goodsSpuNoList',
        type: 'batchInput',
        fieldProps: {
          placeholder: '请输入商品编码',
          allowClear: true,
          showConfig: false,
        },
      },
      {
        formItemProps: {
          label: '商品名称',
          name: 'goodsSpuName',
        },
        key: 'goodsSpuName',
        type: 'input',
        fieldProps: {
          placeholder: '请输入商品名称',
          allowClear: true,
        },
      },
      {
        formItemProps: {
          label: '组合编码',
          name: 'combinationGoodsSpuNoList',
        },
        key: 'combinationGoodsSpuNoList',
        type: 'batchInput',
        fieldProps: {
          placeholder: '请输入组合编码',
          allowClear: true,
          showConfig: false,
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
        type: 'select',
        key: 'enable',
        fieldProps: {
          options: [
            { label: '启用', value: true },
            { label: '停用', value: false },
          ],
        },
        formItemProps: {
          label: '商品状态',
          name: 'enable',
        },
      },
      {
        key: 'warehouseStatus',
        type: 'select',
        formItemProps: {
          label: '仓库状态',
          name: 'warehouseStatus',
        },
        fieldProps: {
          options: EnableOptions,
        },
      },
      {
        key: 'warehouseType',
        type: 'select',
        formItemProps: {
          label: '仓库类型',
          name: 'warehouseType',
        },
        fieldProps: {
          allowClear: true,
          options: enumToOptions(WarehouseTypeEnum),
        },
      },
      {
        key: 'warehouseCategoryId',
        type: 'merchantCreateCategorySelect',
        formItemProps: {
          label: '仓库分类',
          name: 'warehouseCategoryId',
        },
        fieldProps: {
          title: '仓库分类',
          type: CategoryTreeTypeEnum.Warehouse,
          showUnCategorized: true,
        },
      },
      ...showSearchStock,
      {
        key: 'price',
        type: 'rangeInputNumber',
        fieldProps: {
          fieldNames: {
            start: 'priceMin',
            end: 'priceMax',
          },
          min: 0,
          ...inputNumberProps.price,
        },
        formItemProps: {
          label: '定价',
          name: 'price',
        },
      },
      {
        type: 'apiSelect',
        key: 'publisherIdList',
        fieldProps: {
          mode: 'multiple',
          fieldNames: { label: 'key', value: 'value' },
          request: bossBookPublisherSelectInputAll,
        },
        formItemProps: {
          label: '出版社',
          name: 'publisherIdList',
        },
      },
      {
        key: 'supplierIdList',
        type: 'supplierTableSelect',
        fieldProps: {
          allowClear: true,
          mode: 'multiple',
        },
        formItemProps: {
          label: '供应商',
          name: 'supplierIdList',
        },
      },
    ];
  }, [nameOptions, numberFilterTypeOptions, showSearchStock]);

  // 纵向和横向展示的公共table列
  const commonTableColumns = useMemo(() => {
    return [
      {
        title: '图片',
        key: 'image',
        render: (img?: string) => {
          if (!img) {
            return null;
          }
          return <GoodsImage src={img} size="small" />;
        },
      },
      {
        title: '商品名称',
        key: 'goodsSpuName',
      },
      {
        title: '商品编码',
        key: 'goodsSpuNo',
      },
      {
        title: '规格编码',
        key: 'goodsSkuNo',
        sort: true,
      },
      {
        title: '规格名称',
        key: 'goodsSkuName',
        sort: true,
      },

      {
        title: '供应商',
        key: 'supplierName',
        render: (
          _,
          record: {
            goodsSkuNo?: string;
            goodsSkuName?: string;
            skuSupplierInfoList?: (Omit<SkuMultiSupplierInfo, 'supplier'> & {
              supplierId: string;
              supplierName: string;
            })[];
          },
        ) => {
          const targetInfo = record.skuSupplierInfoList?.find(
            (item) => item.preset,
          );

          if (!record.skuSupplierInfoList?.length) {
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
        title: '固定成本价',
        key: 'referenceCost',
      },
    ];
  }, []);

  // 这是纵向展示的table
  const horizontalTableColumns = useMemo(() => {
    const columns: TableColumnType<SpecificationDimensionTableListDTO>[] = [
      {
        title: '仓库',
        key: 'warehouseName',
      },
      ...commonTableColumns,

      {
        width: 'number',
        title: '定价',
        key: 'pricingPrice',
      },
      {
        title: '出版社',
        key: 'publisherName',
      },
      {
        title: 'ISBN',
        key: 'isbn',
      },
      {
        width: 'number',
        title: '实际库存',
        key: 'stock',
        sort: true,
        tooltips: '商品在仓库中的实物库存数量',
        render: (_, record) => {
          const warehouseId = encodeURIComponent(
            JSON.stringify([
              { label: record.warehouseName, value: record.warehouseId },
            ]),
          );
          return (
            <InventoryLink
              value={record.stock}
              authId={authIdsMap.inventoryWarehouseQuery.stock}
              linkPage="实际库存"
              searchParams={{
                warehouseId,
                skuId: record.skuId,
                goodsSpuName: record.goodsSpuName,
                ...getFormValues(),
              }}
            />
          );
        },
      },
      {
        width: 'number',
        title: '成本均价',
        key: 'costAmount',
        sort: true,
        tooltips: '库存余额/实际库存',
      },
      {
        width: 'number',
        title: '库存余额',
        key: 'totalAmount',
        sort: true,
        tooltips: '根据移动加权算法计算而得',
      },
      {
        title: '可销售库存',
        key: 'canSaleStock',
        sort: true,
        titleRender: (title) => {
          return (
            <Flex gap={4}>
              <Typography.Text>{title}</Typography.Text>
              <SysTooltip
                title={
                  <div>
                    根据设置-系统配置-库存设置中的可销售库存配置的公式进行计算,
                    <TypographyV2.Link onClick={goSystemConfiguration}>
                      快速查看
                    </TypographyV2.Link>
                  </div>
                }
              />
            </Flex>
          );
        },
      },
      {
        width: 'number',
        title: '可销占用',
        key: 'bindSaleNum',
        tooltips: '占用可销售库存的数量',
        render: (_, record) => {
          const warehouseId = encodeURIComponent(
            JSON.stringify([
              { label: record.warehouseName, value: record.warehouseId },
            ]),
          );
          return (
            <InventoryLink
              value={record.bindSaleNum}
              authId={authIdsMap.inventoryWarehouseQuery.canSaleStock}
              linkPage="可销售库存"
              searchParams={{
                warehouseId,
                skuId: record.skuId,
                goodsSpuName: record.goodsSpuName,
                goodsSkuName: record.goodsSkuName,
                goodsSkuNo: record.goodsSkuNo,
                ...getFormValues(),
              }}
            />
          );
        },
      },
      {
        width: 'number',
        title: '可发货库存',
        key: 'canDeliverStock',
        sort: true,
        tooltips: '实际库存-已审核未发货的数量，订单审核成功后将占用该数量',
      },
      {
        width: 'number',
        title: '可发占用',
        key: 'bindDeliverNum',
        tooltips: '占用可发货库存的数量',
        render: (_, record) => {
          const warehouseId = encodeURIComponent(
            JSON.stringify([
              { label: record.warehouseName, value: record.warehouseId },
            ]),
          );
          return (
            <InventoryLink
              value={record.bindDeliverNum}
              authId={authIdsMap.inventoryWarehouseQuery.canDeliverStock}
              linkPage="可发货库存"
              searchParams={{
                warehouseId,
                skuId: record.skuId,
                goodsSpuName: record.goodsSpuName,
                goodsSkuName: record.goodsSkuName,
                goodsSkuNo: record.goodsSkuNo,
                ...getFormValues(),
              }}
            />
          );
        },
      },
      {
        title: '采购在途',
        key: 'stockPurchaseWayBalance',
        sort: true,
        tooltips:
          '已确认状态的采购订单中待入库数之和，待入库数<0时当0处理（超入）',
      },
      {
        title: '调拨在途',
        key: 'stockTransferWayBalance',
        sort: true,
        tooltips:
          '已确认的调拨出库单中待入库数之和，待入库数=出库数量-已入库数量，待入库数<0时当0处理（超入）',
      },
      {
        title: '销退在途',
        key: 'stockReturnWayBalance',
        sort: true,
        tooltips: '已审核且待收货的售后单中申请数量之和',
      },
      {
        width: 'number',
        title: '昨日实发量',
        key: 'yesterdaySales',
        sort: true,
        tooltips:
          '按单据日期统计前一天已确认的销售出库单，存在1天延迟（不包含今天新增的销售出库单）',
      },
      {
        width: 'number',
        title: '7天实发量',
        key: 'weekSales',
        sort: true,
        tooltips:
          '按单据日期统计前7天已确认的销售出库单，存在1天延迟（不包含今天新增的销售出库单）',
      },
      {
        width: 'number',
        title: '30天实发量',
        key: 'monthSales',
        sort: true,
        tooltips:
          '按单据日期统计前30天已确认的销售出库单，存在1天延迟（不包含今天新增的销售出库单）',
      },
      {
        width: 'number',
        title: '昨日销量',
        key: 'salesOneDay',
        sort: true,
        tooltips: '按订单付款时间统计，存在1天延迟（不包含今天新增的订单）',
      },
      {
        width: 'number',
        title: '7天销量',
        key: 'salesSevenDay',
        sort: true,
        tooltips: '按订单付款时间统计，存在1天延迟（不包含今天新增的订单）',
      },
      {
        width: 'number',
        title: '30天销量',
        key: 'salesThirtyDay',
        sort: true,
        tooltips:
          '按订单付款时间统计前30天的订单，存在1天延迟（不包含今天新增的订单）',
      },
      {
        width: 'number',
        title: '90天销量',
        key: 'salesNinetyDay',
        sort: true,
        tooltips:
          '按订单付款时间统计前90天的订单，存在1天延迟（不包含今天新增的订单）',
      },
      {
        width: 'number',
        title: '总销量',
        key: 'salesTotal',
        sort: true,
        tooltips: '统计所有非已取消订单，存在1天延迟（不包含今天新增的订单）',
      },
      {
        width: 'remark',
        title: '昨日实退量',
        key: 'yesterdayReturn',
        sort: true,
        tooltips:
          '按单据日期统计前一天已确认的销售退货单，存在1天延迟（不包含今天新增的销售退货单）',
      },
      {
        width: 'number',
        title: '7天实退量',
        key: 'weekReturn',
        sort: true,
        tooltips:
          '按单据日期统计前7天已确认的销售退货单，存在1天延迟（不包含今天新增的销售退货单））',
      },
      {
        width: 'remark',
        title: '30天实退量',
        key: 'monthReturn',
        sort: true,
        tooltips:
          '按单据日期统计前30天已确认的销售退货单，存在1天延迟（不包含今天新增的销售退货单',
      },
      {
        width: 'remark',
        title: '昨日退货量',
        key: 'returnOneDay',
        sort: true,
        tooltips:
          '按售后单审核时间统计退货/换货的数量，存在1天延迟（不包含今天新增的售后单）',
      },
      {
        width: 'remark',
        title: '7天退货量',
        key: 'returnSevenDay',
        sort: true,
        tooltips:
          '按售后单审核时间统计前7天退货/换货的数量，存在1天延迟（不包含今天新增的售后单）',
      },
      {
        width: 'remark',
        title: '30天退货量',
        key: 'returnThirtyDay',
        sort: true,
        tooltips:
          '按售后单审核时间统计前30天退货/换货的数量，存在1天延迟（不包含今天新增的售后单）',
      },
      {
        width: 'remark',
        title: '90天退货量',
        key: 'returnNinetyDay',
        sort: true,
        tooltips:
          '按售后单审核时间统计前90天退货/换货的数量，存在1天延迟（不包含今天新增的售后单）',
      },
      {
        width: 'remark',
        title: '总退货量',
        key: 'returnTotal',
        sort: true,
        tooltips:
          '按售后单审核时间统计所有退货/换货的数量，存在1天延迟（不包含今天新增的售后单）',
      },
    ];

    return columns;
  }, [commonTableColumns, getFormValues, goSystemConfiguration]);

  // 这是横向展示的table
  const verticalTableColumns = useMemo(() => {
    return [...commonTableColumns];
  }, [commonTableColumns]);

  // 根据选择visualAngle展示那种columns
  const tableColumnsByVisualAngle = useMemo(() => {
    if (visualAngle === AngleView['横向库存']) {
      return warehouseNameList
        ? [...verticalTableColumns, ...warehouseNameList]
        : verticalTableColumns;
    } else {
      return horizontalTableColumns;
    }
  }, [
    horizontalTableColumns,
    verticalTableColumns,
    visualAngle,
    warehouseNameList,
  ]);

  const getTotalData = useCallback(
    async (params: SpecificationDimensionParams) => {
      const res = await getTotal(params);
      if (res?.success && res?.data) {
        const {
          totalStock: stock,
          totalCanSaleStock: canSaleStock,
          totalPageAmount: totalAmount,
          totalCanDeliveryStock: canDeliverStock,
          warehouseModeDataList,
          ...rest
        } = res.data;
        const formatData = dynamicTotalData(warehouseModeDataList ?? []);

        setSummaryData({
          stock,
          canSaleStock,
          totalAmount,
          canDeliverStock,
          ...rest,
          ...formatData,
        });
      }
    },
    [getTotal, dynamicTotalData],
  );

  /**发送请求前的参数处理 */
  const beforeSearchData = useCallback(
    (params: CommonRecord) => {
      const { warehouseIdList, goodsSkuIdList } = params;

      if (warehouseIdList?.length) {
        // 如果选择了仓库，不需要展开按钮
        setShowExpandButton(false);
      }

      const newParams: SpecificationDimensionParams = {
        ...params,
        separateWarehouse: true, // 分仓查询
        dimension: 2, // 规格维度
        goodsSkuNoVagueType: 0, // 精确匹配规格编码
      };

      if (warehouseIdList) {
        const warehouseIdListInfo = warehouseIdList as CommonSelectEnumString[];
        newParams.warehouseIdList = warehouseIdListInfo.map((v) =>
          typeof v === 'object' ? v.value : v,
        );
      }

      if (goodsSkuIdList) {
        const goodsSkuIdListInfo = goodsSkuIdList as CommonSelectEnumString[];
        newParams.goodsSkuIdList = goodsSkuIdListInfo.map((v) => v.value);
      }

      void getTotalData(newParams);
      return newParams;
    },
    [getTotalData],
  );

  const toManualRecalculateCostPage = useCallback(() => {
    openTab(routerMap.manualRecalculateCost.route);
  }, [openTab]);

  const handleVisualAngleChange = async (newAngle: AngleView) => {
    const isWarehouseMode = newAngle === AngleView['横向库存'];
    setCurrentWarehouseMode(isWarehouseMode); // 更新 state
    setVisualAngle(newAngle);
    setShowExpandButton(isWarehouseMode);

    await mutateInventoryConfigWarehouseModeSet({
      defaultWarehouseMode: isWarehouseMode,
    });

    tableRef?.current?.reload();
  };

  const beforeListData = useCallback(
    (data: SpecificationDimensionTableListDTO[]) => {
      if (data.length && visualAngle === AngleView['横向库存']) {
        if (data[0]) {
          const { warehouseModeDataList = [] } = data[0];
          // 1、表头处理
          const showColumns = dynamicColumns(
            warehouseModeDataList,
            WAREHOUSENUMLIMT,
            showExpandButton,
          );
          // 如果实际仓库数量不足5（这里返回的有合计列所以加1），不需要展示按钮

          if (warehouseModeDataList.length <= WAREHOUSENUMLIMT) {
            setShowExpandButton(false);
          }

          setWarehouseNameList(showColumns);
        }
      } else {
        getWarehouseColumns()
          .then((columns) => {
            const { warehouseIdList } = form.getFieldsValue();
            // 对数据进行过滤
            const convertedColumns = columns.map((v) => {
              return {
                warehouseId: v.value,
                warehouseName: v.warehouseName,
              };
            }) as WarehouseModeDataListType[];
            const convertedColumn = warehouseIdList?.length
              ? convertedColumns.filter((column) =>
                  warehouseIdList.some(
                    (item) => item.value === column.warehouseId,
                  ),
                )
              : convertedColumns;

            const showColumns = dynamicColumns(
              convertedColumn,
              WAREHOUSENUMLIMT,
              showExpandButton,
            );
            if (columns.length <= WAREHOUSENUMLIMT) {
              // 如果返回的没数据，那么不展示更多按钮
              setShowExpandButton(false);
            }

            setWarehouseNameList(showColumns);
          })
          .catch((error) => {
            reject(error);
          });
      }

      return data;
    },
    [dynamicColumns, form, getWarehouseColumns, showExpandButton, visualAngle],
  );

  const showOnclick = useCallback(() => {
    // 发送请求
    setShowExpandButton(false);
    tableRef.current?.reload();
  }, [tableRef]);

  const clearOnClick = useCallback(() => {
    // 只要在横向库存视角下重置恢复重置按钮
    if (visualAngle === AngleView['横向库存']) {
      setShowExpandButton(true);
      tableRef.current?.reload();
    }
  }, [tableRef, visualAngle]);

  return {
    form,
    visualAngle,
    showExpandButton,
    isShowNumberFilterTypeAndEnable,
    initialSearchValues,
    summaryData,
    tableRef,
    searchColumns,
    tableColumnsByVisualAngle,
    onValuesChange,
    onReset,
    showOnclick,
    clearOnClick,
    beforeSearchData,
    beforeListData,
    handleVisualAngleChange,
    toManualRecalculateCostPage,
  };
};
