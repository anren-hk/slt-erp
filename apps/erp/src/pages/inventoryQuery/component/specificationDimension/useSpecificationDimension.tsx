import { useOpenTab } from '@/hooks/useOpenTab';
import { useTabRefresh } from '@/hooks/useTabRefresh';
import { routerMap } from '@/router/routerMap';
import type { CollectionProps, TableColumnType } from '@slt/base-ui';
import {
  Flex,
  Form,
  GoodsImage,
  inputNumberProps,
  msgInfo,
  SysTooltip,
  Typography,
  TypographyV2,
  useAppContext,
} from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import { type BizTableRef, type QueryFormListItem } from '@slt/biz-ui';
import { useMutation } from '@slt/net-query';
import {
  bossBookPublisherSelectInputAll,
  inventoryInfoTotalData,
  type SpecificationDimensionParams,
  type SpecificationDimensionTableListDTO,
  type SummaryDataType,
} from '@slt/services';
import { useCallback, useMemo, useRef, useState } from 'react';
import { DimensionType, NumberFilterType } from '../../type';
import type { SpecificationDimensionForm } from './types';
import { EnableOptions, enumToOptions, WarehouseTypeEnum } from '@slt/utils';
import { getNumberFilterTypeOptionsWithDisabled } from '../../utils';
import {
  GoodsSkuDistributionType,
  InventoryLink,
  MultiSupplierModal,
  type SkuMultiSupplierInfo,
} from '@/components/biz';
import { authIdsMap } from '@/constants/authIds';
import { CategoryTreeTypeEnum } from '@/constants/common';
import { cloneDeep, isNil } from 'lodash-es';
import type { IOption } from '@slt/base-ui';

const { Link } = Typography;

export const useSpecificationDimension = () => {
  /**table表的合计项 */
  const [summaryData, setSummaryData] = useState<SummaryDataType>({});
  const [searchParams, setSearchParams] =
    useState<SpecificationDimensionForm>();

  // 数量过滤选项，用于控制互斥禁用
  // 初始化时根据默认值设置 disabled 状态
  const [numberFilterTypeOptions, setNumberFilterTypeOptions] = useState<
    IOption[]
  >(() => {
    const defaultValue = [NumberFilterType['不显示实际库存为0']];
    // 使用提取的函数来计算初始状态
    return getNumberFilterTypeOptionsWithDisabled(defaultValue);
  });

  const tableRef =
    useRef<BizTableRef<SpecificationDimensionTableListDTO>>(null);
  useTabRefresh({
    refreshFunc: () => {
      tableRef.current?.reload();
    },
  });

  const { openTab } = useOpenTab();
  const [form] = Form.useForm<SpecificationDimensionForm>();
  const { authIds } = useAppContext();

  const initialValues = useMemo(() => {
    return {
      dimension: DimensionType.规格维度,
      separateWarehouse: false,
    };
  }, []);

  const { mutate: getTotal } = useMutation(inventoryInfoTotalData);

  const getWarehouseSearchParams = useCallback(() => {
    // 1、获取当前选择的仓库、仓库分类、仓库类型
    const { warehouseIdInfo, warehouseCategoryId, warehouseType } =
      form.getFieldsValue();
    // 2、将值进行encodeURIComponent，独立处理每个字段
    const result: {
      warehouseId?: string;
      warehouseCategoryId?: string;
      warehouseType?: string | number;
    } = {};

    if (warehouseIdInfo) {
      const filterWarehouseList = warehouseIdInfo.map((v) => {
        return { label: v.label, value: v.value };
      });
      result.warehouseId = encodeURIComponent(
        JSON.stringify(filterWarehouseList),
      );
    }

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

  const warehouseParams = useMemo(() => {
    const {
      warehouseType,
      warehouseStatus,
      warehouseCategoryId,
      numberFilterTypeList,
    } = searchParams || {};
    return {
      warehouseType,
      warehouseStatus,
      warehouseCategoryId,
      numberFilterTypeList,
    };
  }, [searchParams]);

  /**
   * @description: 可销售库存的title的render
   * 同时提供了一个链接，用户点击后可快速跳转到系统配置页面查看库存设置。
   * @param {*}
   * @return {*}
   */
  const canSaleStockTitle = useCallback(() => {
    const goSystemConfiguration = () => {
      if (authIds?.includes('2033')) {
        openTab(routerMap.systemConfiguration.route, {
          search: {
            activeKey: 'inventorySetting',
          },
        });
      } else {
        msgInfo('没有库存设置权限');
      }
    };

    return (
      <div>
        根据设置-系统配置-库存设置中的可销售库存配置的公式进行计算,
        <Link onClick={goSystemConfiguration}>快速查看</Link>
      </div>
    );
  }, [authIds, openTab]);

  const onValuesChange = useCallback(
    (values: Partial<SpecificationDimensionForm>) => {
      if ('numberFilterTypeList' in values) {
        // 获取表单中所有已选择的值（包括之前已选择的其他值）
        const allFormValues = form.getFieldsValue();
        const selectedValue = allFormValues['numberFilterTypeList'];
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
        key: 'warehouseIdInfo',
        type: 'warehouseTableSelect',
        fieldProps: {
          mode: 'multiple',
          allowClear: true,
          manual: true,
          labelInValue: true,
        },
        formItemProps: {
          label: '仓库',
          name: 'warehouseIdInfo',
        },
      },
      {
        type: 'goodsTableSelect',
        key: 'goodsSkuIdList',
        fieldProps: {
          showDisabled: true,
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
        key: 'canSaleStock',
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
          name: 'canSaleStock',
        },
      },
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
  }, [nameOptions, numberFilterTypeOptions]);

  const tableColumns = useMemo(() => {
    const columns: TableColumnType<SpecificationDimensionTableListDTO>[] = [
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
        title: '固定成本价',
        key: 'referenceCost',
      },
      {
        width: 'number',
        title: '实际库存',
        key: 'stock',
        sort: true,
        tooltips: '商品在仓库中的实物库存数量',
        render: (_, record) => {
          return (
            <InventoryLink
              value={record.stock}
              authId={authIdsMap.inventoryQuery.stock}
              linkPage="实际库存"
              searchParams={{
                skuId: record.skuId,
                goodsSpuName: record.goodsSpuName,
                ...getWarehouseSearchParams(),
              }}
              tabSearchParams={warehouseParams}
            />
          );
        },
      },
      {
        width: 'number',
        title: '成本均价',
        key: 'costAmount',
        tooltips: '库存余额/实际库存',
        sort: true,
      },
      {
        width: 'number',
        title: '库存余额',
        key: 'totalAmount',
        tooltips: '根据移动加权算法计算而得',
        sort: true,
      },
      {
        title: '可销售库存',
        key: 'canSaleStock',
        sort: true,
        titleRender: (title) => {
          return (
            <Flex gap={4}>
              <Typography.Text>{title}</Typography.Text>
              <SysTooltip title={canSaleStockTitle()} />
            </Flex>
          );
        },
      },
      {
        title: '可销占用',
        key: 'bindSaleNum',
        tooltips: '占用可销售库存的数量',
        render: (_, record) => {
          return (
            <InventoryLink
              value={record.bindSaleNum}
              authId={authIdsMap.inventoryQuery.bindSaleNum}
              linkPage="可销售库存"
              searchParams={{
                skuId: record.skuId,
                goodsSpuName: record.goodsSpuName,
                goodsSkuName: record.goodsSkuName,
                goodsSkuNo: record.goodsSkuNo,
                ...getWarehouseSearchParams(),
              }}
            />
          );
        },
      },
      {
        width: 'number',
        title: '可发货库存',
        key: 'canDeliverStock',
        tooltips: '实际库存-已审核未发货的数量，订单审核成功后将占用该数量',
        sort: true,
      },
      {
        title: '可发占用',
        key: 'bindDeliverNum',
        tooltips: '占用可发货库存的数量',
        render: (_, record) => {
          return (
            <InventoryLink
              value={record.bindDeliverNum}
              authId={authIdsMap.inventoryQuery.bindDeliverNum}
              linkPage="可发货库存"
              searchParams={{
                skuId: record.skuId,
                goodsSpuName: record.goodsSpuName,
                goodsSkuName: record.goodsSkuName,
                goodsSkuNo: record.goodsSkuNo,
                ...getWarehouseSearchParams(),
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
      {
        width: 'action',
        title: '操作',
        key: 'action',
        fixed: 'right',
        needExport: false,
        render: (_, record) => {
          return (
            <InventoryLink
              value="分仓明细"
              linkPage="分仓明细"
              searchParams={{
                skuId: record.skuId,
                goodsSkuName: record.goodsSpuName,
                ...getWarehouseSearchParams(),
              }}
              tabSearchParams={warehouseParams}
            />
          );
        },
      },
    ];

    return columns;
  }, [canSaleStockTitle, getWarehouseSearchParams, warehouseParams]);

  const getTotalData = useCallback(
    async (params: CommonRecord) => {
      const res = await getTotal(params as SpecificationDimensionParams);
      if (res?.success && res?.data) {
        const {
          totalStock: stock,
          totalCanSaleStock: canSaleStock,
          totalPageAmount: totalAmount,
          totalCanDeliveryStock: canDeliverStock,
          ...rest
        } = res.data;

        setSummaryData({
          stock,
          canSaleStock,
          totalAmount,
          canDeliverStock,
          ...rest,
        });
      }
    },
    [setSummaryData, getTotal],
  );

  /**发送请求前的参数处理 */
  const getSearchParam = useCallback((params: SpecificationDimensionForm) => {
    const newParams = cloneDeep(params);

    if (newParams?.warehouseIdInfo) {
      newParams.warehouseIdList = newParams?.warehouseIdInfo?.map(
        (v) => v.value,
      );
      delete newParams?.warehouseIdInfo;
    }

    return newParams;
  }, []);

  /**发送请求前的参数处理 */
  const beforeSearchData = useCallback(
    (params: SpecificationDimensionForm) => {
      const { warehouseCategoryId } = form.getFieldsValue();
      setSearchParams({ ...params, warehouseCategoryId });
      const newParams = getSearchParam(params);
      void getTotalData(newParams);
      return newParams;
    },
    [form, getSearchParam, getTotalData],
  );

  // NOTE：beforeLabelInValueKeys字段已处理，导出时不需要再单独处理
  // const getExportParams = useCallback(() => {
  //   const param = getSearchParam(form.getFieldsValue());
  //   const { goodsSkuIdList = [], warehouseCategoryId } = param;
  //   const goodsSkuIdListInfo = goodsSkuIdList.length
  //     ? goodsSkuIdList.map((v) => v.value)
  //     : undefined;
  //   const newWarehouseCategoryId =
  //     warehouseCategoryId?.value ?? warehouseCategoryId;
  //   const params = {
  //     ...param,
  //     goodsSkuIdList: goodsSkuIdListInfo,
  //     warehouseCategoryId: newWarehouseCategoryId,
  //   };
  //   return {
  //     queryCondition: { ...params, ...initialValues },
  //   };
  // }, [form, initialValues, getSearchParam]);

  return {
    form,
    tableRef,
    initialValues,
    summaryData,
    searchColumns,
    tableColumns,
    beforeSearchData,
    onValuesChange,
    onReset,
    getWareInfo: getWarehouseSearchParams,
    // getExportParams,
  };
};
