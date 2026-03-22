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
import {
  EnableOptions,
  enumToOptions,
  WarehouseTypeEnum,
  type CommonSelectEnum,
} from '@slt/utils';
import { getNumberFilterTypeOptionsWithDisabled } from '../../utils';
import type { IOption } from '@slt/base-ui';
import { GoodsSkuDistributionType } from '@/components/biz';
import { CategoryTreeTypeEnum } from '@/constants/common';

const { Link } = Typography;

type FormValues = {
  warehouseIdList?: string[];
  goodsSpuIdList?: CommonSelectEnum<string>[];
  enable?: boolean;
  stockMin?: number;
  stockMax?: number;
  canSaleStockMin?: number;
  canSaleStockMax?: number;
  priceMin?: number;
  priceMax?: number;
  publisherIdList?: string[];
  separateWarehouse?: boolean;
  numberFilterTypeList?: NumberFilterType[];
};

export const useGoodsDimension = () => {
  /**table表的合计项 */
  const [summaryData, setSummaryData] = useState<SummaryDataType>({});
  const tableRef =
    useRef<BizTableRef<SpecificationDimensionTableListDTO>>(null);
  useTabRefresh({
    refreshFunc: () => {
      tableRef.current?.reload();
    },
  });

  const [form] = Form.useForm<FormValues>();

  const { authIds } = useAppContext();
  const { openTab } = useOpenTab();

  const initialValues = useMemo(() => {
    return {
      dimension: DimensionType.商品维度,
      separateWarehouse: false,
    };
  }, []);

  // 数量过滤选项，用于控制互斥禁用
  // 初始化时根据默认值设置 disabled 状态
  const [numberFilterTypeOptions, setNumberFilterTypeOptions] = useState<
    IOption[]
  >(() => {
    const defaultValue = [NumberFilterType['不显示实际库存为0']];
    // 使用提取的函数来计算初始状态
    return getNumberFilterTypeOptionsWithDisabled(defaultValue);
  });

  const { mutate: getTotal } = useMutation(inventoryInfoTotalData);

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
    (values: Partial<FormValues>) => {
      if ('numberFilterTypeList' in values) {
        // 获取表单中所有已选择的值（包括之前已选择的其他值）
        const allFormValues = form.getFieldsValue() as FormValues & {
          numberFilterTypeList?: NumberFilterType[];
        };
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

  const nameOptions: CollectionProps['nameOptions'] = useMemo(() => {
    return [
      {
        type: 'input',
        formItemProps: {
          label: '快速查询',
          name: 'commonQuery',
        },
        fieldProps: {
          placeholder: `请输入商品名称/商品编码/ISBN查询`,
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
        key: 'warehouseIdList',
        type: 'warehouseTableSelect',
        fieldProps: {
          mode: 'multiple',
          allowClear: true,
        },
        formItemProps: {
          label: '仓库',
          name: 'warehouseIdList',
        },
      },
      {
        type: 'goodsTableSelect',
        key: 'goodsSpuIdList',
        fieldProps: {
          showDisabled: true,
          isSpuDimension: true,
          fieldNames: { value: 'id' },
          acceptGoodsTabs: [GoodsSkuDistributionType['商品']],
          // NOTE:库存查询商品维度的商品选择单独区分
          globalTableId: 'inventory_goods_select',
        },
        formItemProps: { label: '商品', name: 'goodsSpuIdList' },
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
        sort: true,
      },
      {
        title: '商品编码',
        key: 'goodsSpuNo',
        sort: true,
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
        tooltips: '商品在仓库中的实物库存数量',
        render: (value: number) => {
          return value ? value : 0;
        },
      },
      {
        width: 'number',
        title: '成本均价',
        key: 'costAmount',
        tooltips: '库存余额/实际库存',
      },
      {
        width: 'number',
        title: '库存余额',
        key: 'totalAmount',
        tooltips: '根据移动加权算法计算而得',
      },
      {
        title: '可销售库存',
        key: 'canSaleStock',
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
      },
      {
        width: 'number',
        title: '可发货库存',
        key: 'canDeliverStock',
        tooltips: '实际库存-已审核未发货的数量，订单审核成功后将占用该数量',
        render: (value: number) => {
          return value ? value : 0;
        },
      },
      {
        title: '可发占用',
        key: 'bindDeliverNum',
        tooltips: '占用可发货库存的数量',
      },
      {
        title: '采购在途',
        key: 'stockPurchaseWayBalance',

        tooltips:
          '已确认状态的采购订单中待入库数之和，待入库数<0时当0处理（超入）',
      },
      {
        title: '调拨在途',
        key: 'stockTransferWayBalance',

        tooltips:
          '已确认的调拨出库单中待入库数之和，待入库数=出库数量-已入库数量，待入库数<0时当0处理（超入）',
      },
      {
        title: '销退在途',

        key: 'stockReturnWayBalance',
        tooltips: '已审核且待收货的售后单中申请数量之和',
      },
      {
        width: 'number',
        title: '昨日实发量',
        key: 'yesterdaySales',

        tooltips:
          '按单据日期统计前一天已确认的销售出库单，存在1天延迟（不包含今天新增的销售出库单）',
      },
      {
        width: 'number',
        title: '7天实发量',
        key: 'weekSales',

        tooltips:
          '按单据日期统计前7天已确认的销售出库单，存在1天延迟（不包含今天新增的销售出库单）',
      },
      {
        width: 'number',
        title: '30天实发量',
        key: 'monthSales',

        tooltips:
          '按单据日期统计前30天已确认的销售出库单，存在1天延迟（不包含今天新增的销售出库单）',
      },
      {
        width: 'number',
        title: '昨日销量',
        key: 'salesOneDay',

        tooltips: '按订单付款时间统计，存在1天延迟（不包含今天新增的订单）',
      },
      {
        width: 'number',
        title: '7天销量',
        key: 'salesSevenDay',

        tooltips: '按订单付款时间统计，存在1天延迟（不包含今天新增的订单）',
      },
      {
        width: 'number',
        title: '30天销量',
        key: 'salesThirtyDay',
        tooltips:
          '按订单付款时间统计前30天的订单，存在1天延迟（不包含今天新增的订单）',
      },
      {
        width: 'number',
        title: '90天销量',
        key: 'salesNinetyDay',
        tooltips:
          '按订单付款时间统计前90天的订单，存在1天延迟（不包含今天新增的订单）',
      },
      {
        width: 'number',
        title: '总销量',
        key: 'salesTotal',
        tooltips: '统计所有非已取消订单，存在1天延迟（不包含今天新增的订单）',
      },
      {
        width: 'remark',
        title: '昨日实退量',
        key: 'yesterdayReturn',
        tooltips:
          '按单据日期统计前一天已确认的销售退货单，存在1天延迟（不包含今天新增的销售退货单）',
      },
      {
        width: 'number',
        title: '7天实退量',
        key: 'weekReturn',
        tooltips:
          '按单据日期统计前7天已确认的销售退货单，存在1天延迟（不包含今天新增的销售退货单））',
      },
      {
        width: 'remark',
        title: '30天实退量',
        key: 'monthReturn',
        tooltips:
          '按单据日期统计前30天已确认的销售退货单，存在1天延迟（不包含今天新增的销售退货单',
      },
      {
        width: 'remark',
        title: '昨日退货量',
        key: 'returnOneDay',
        tooltips:
          '按售后单审核时间统计退货/换货的数量，存在1天延迟（不包含今天新增的售后单）',
      },
      {
        width: 'remark',
        title: '7天退货量',
        key: 'returnSevenDay',
        tooltips:
          '按售后单审核时间统计前7天退货/换货的数量，存在1天延迟（不包含今天新增的售后单）',
      },
      {
        width: 'remark',
        title: '30天退货量',
        key: 'returnThirtyDay',
        tooltips:
          '按售后单审核时间统计前30天退货/换货的数量，存在1天延迟（不包含今天新增的售后单）',
      },
      {
        width: 'remark',
        title: '90天退货量',
        key: 'returnNinetyDay',
        tooltips:
          '按售后单审核时间统计前90天退货/换货的数量，存在1天延迟（不包含今天新增的售后单）',
      },
      {
        width: 'remark',
        title: '总退货量',
        key: 'returnTotal',
        tooltips:
          '按售后单审核时间统计所有退货/换货的数量，存在1天延迟（不包含今天新增的售后单）',
      },
    ];

    return columns;
  }, [canSaleStockTitle]);

  const getTotalData = useCallback(
    async (params: CommonRecord) => {
      const res = await getTotal(params as SpecificationDimensionParams);
      if (res?.success && res?.data) {
        const {
          totalStock: stock,
          totalCanSaleStock: canSaleStock,
          totalPageAmount: totalAmount,
          yesterdaySales,
          weekSales,
          monthSales,
          yesterdayReturn,
          weekReturn,
          monthReturn,
          stockPurchaseWayBalance,
          stockTransferWayBalance,
          stockReturnWayBalance,
          salesNinetyDay,
          salesTotal,
          returnNinetyDay,
          returnTotal,
          salesOneDay,
          salesSevenDay,
          salesThirtyDay,
          returnOneDay,
          returnSevenDay,
          returnThirtyDay,
        } = res.data;
        setSummaryData({
          yesterdaySales,
          weekSales,
          monthSales,
          yesterdayReturn,
          weekReturn,
          monthReturn,
          stock,
          canSaleStock,
          totalAmount,
          stockPurchaseWayBalance,
          stockTransferWayBalance,
          stockReturnWayBalance,
          salesNinetyDay,
          salesTotal,
          returnNinetyDay,
          returnTotal,
          salesOneDay,
          salesSevenDay,
          salesThirtyDay,
          returnOneDay,
          returnSevenDay,
          returnThirtyDay,
        });
      }
    },
    [getTotal],
  );

  const getSearchParam = useCallback((params: FormValues) => {
    return params;
  }, []);

  /**发送请求前的参数处理 */
  const beforeSearchData = useCallback(
    (params: FormValues) => {
      const newParams = getSearchParam(params);
      void getTotalData(newParams);
      return newParams;
    },
    [getSearchParam, getTotalData],
  );

  return {
    form,
    tableRef,
    initialValues,
    summaryData,
    searchColumns,
    tableColumns,
    onReset,
    beforeSearchData,
    onValuesChange,
  };
};
