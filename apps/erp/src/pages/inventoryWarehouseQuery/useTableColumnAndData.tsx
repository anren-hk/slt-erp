import type { CommonRecord } from '@slt/base-utils';
import { isEmptyValue } from '@slt/base-utils';
import { PLACEHOLDER } from '@slt/utils';
import {
  ColumnWidth,
  msgInfo,
  TypographyV2,
  useAppContext,
} from '@slt/base-ui';
import {
  basicWarehouseSelectInputMore,
  type SpecificationDimensionTableListDTO,
  type WarehouseModeDataListType,
} from '@slt/services';
import { authIdsMap } from '@/constants/authIds';
import { useCallback } from 'react';
import { InventoryLink } from '@/components/biz';
import { useMutation } from '@slt/net-query';
import { WarehouseTypeEnum } from '@slt/utils';
import { routerMap } from '@/router/routerMap';
import { useOpenTab } from '@/hooks/useOpenTab';

const { Link } = TypographyV2;

type TableColumnAndDataProps = {
  getFormValues: () => CommonRecord;
  getWarehouseTabSearchParams: () => CommonRecord;
};

/**
 * 用来处理table的动态分组表头展示和数据处理
 */
export const useTableColumnAndData = (props: TableColumnAndDataProps) => {
  const { getFormValues, getWarehouseTabSearchParams } = props;
  const { openTab } = useOpenTab();
  const { authIds } = useAppContext();
  const { mutate: mutateWarehouseSelect } = useMutation(
    basicWarehouseSelectInputMore,
  );

  const goSystemConfiguration = useCallback(() => {
    if (authIds?.includes(authIdsMap.systemConfiguration.inventorySetting)) {
      openTab(routerMap.systemConfiguration.route, {
        search: {
          activeKey: 'inventorySetting',
        },
      });
    } else {
      msgInfo('没有库存设置权限');
    }
  }, [authIds, openTab]);

  /**
   * @description: 点击合计（实际库存、可销售库存、可发货库存）的时候需要携带这一行的展示的仓库
   * @param {boolean} shouldNotShowAllHeaders 是否展示的列是完全展开还是默认几列
   * @param {number} showNum 默认展示的仓库数量
   * @param {WarehouseModeDataListType[]} warehouses 仓库信息
   */
  const getWarehouseList = useCallback(
    (
      shouldNotShowAllHeaders: boolean,
      showNum: number,
      warehouses: WarehouseModeDataListType[],
    ) => {
      const displayedWarehouses = shouldNotShowAllHeaders
        ? warehouses.slice(0, showNum)
        : warehouses;
      const formattedWarehouses = displayedWarehouses.map((v) => {
        return {
          label: v.warehouseName,
          value: v.warehouseId,
        };
      });

      const encodedWarehouseData = encodeURIComponent(
        JSON.stringify(formattedWarehouses),
      );

      return encodedWarehouseData;
    },
    [],
  );

  /**
   * @description: 获取动态表头，默认展示表头数量，指定
   * @param {SpecificationDimensionTableListDTO} groupTableHeader 需要处理的表头列数据
   * @param {number} showNum 默认展示的表头数量，目前需求是5
   * @param {boolean} putFirstHeader 指定表头放在首列
   */
  const dynamicColumns = useCallback(
    (
      groupTableHeader: WarehouseModeDataListType[],
      showNum: number,
      shouldNotShowAllHeaders: boolean,
      putFirstHeader?: string[],
    ) => {
      const groupHeader = groupTableHeader?.map((v) => {
        return {
          title: v.warehouseName,
          key: v.warehouseId,
          children: [
            {
              title: '实际库存',
              width: ColumnWidth.Number,
              key: `stock`,
              tooltips: '商品在仓库中的实物库存数量',
              render: (
                _: number,
                record: SpecificationDimensionTableListDTO,
              ) => {
                const warehouseId = encodeURIComponent(
                  JSON.stringify([
                    {
                      label: v.warehouseName,
                      value: v.warehouseId,
                    },
                  ]),
                );

                const { warehouseModeDataList } = record;
                const warehouse = warehouseModeDataList?.find(
                  (w) => w.warehouseId === v.warehouseId,
                );
                return (
                  <InventoryLink
                    value={warehouse?.stock}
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
              title: '成本均价',
              width: ColumnWidth.Number,
              key: `costAmount`,
              tooltips: '库存余额/实际库存',
              render: (
                _: number,
                record: SpecificationDimensionTableListDTO,
              ) => {
                const { warehouseModeDataList } = record;
                const warehouse = warehouseModeDataList?.find(
                  (w) => w.warehouseId === v.warehouseId,
                );
                const costAmount = warehouse?.costAmount;
                return isEmptyValue(costAmount) ? PLACEHOLDER : costAmount;
              },
            },
            {
              title: '可销售库存',
              width: ColumnWidth.Remark,
              key: `canSaleStock`,
              tooltips: {
                title: (
                  <div>
                    根据设置-系统配置-库存设置中的可销售库存配置的公式进行计算,
                    <Link onClick={goSystemConfiguration}>快速查看</Link>
                  </div>
                ),
              },
              render: (
                _: number,
                record: SpecificationDimensionTableListDTO,
              ) => {
                const warehouseId = encodeURIComponent(
                  JSON.stringify([
                    {
                      label: v.warehouseName,
                      value: v.warehouseId,
                    },
                  ]),
                );
                const { warehouseModeDataList } = record;
                const warehouse = warehouseModeDataList?.find(
                  (w) => w.warehouseId === v.warehouseId,
                );
                return (
                  <InventoryLink
                    value={warehouse?.canSaleStock}
                    authId={authIdsMap.inventoryWarehouseQuery.canSaleStock}
                    linkPage="可销售库存"
                    searchParams={{
                      skuId: record.skuId,
                      goodsSpuName: record.goodsSpuName,
                      goodsSkuName: record.goodsSkuName,
                      goodsSkuNo: record.goodsSkuNo,
                      warehouseId,
                      ...getFormValues(),
                    }}
                  />
                );
              },
            },
            {
              title: '可发货库存',
              width: ColumnWidth.Remark,
              key: `canDeliverStock`,
              tooltips:
                '实际库存-已审核未发货的数量，订单审核成功后将占用该数量',
              render: (
                _: number,
                record: SpecificationDimensionTableListDTO,
              ) => {
                const warehouseId = encodeURIComponent(
                  JSON.stringify([
                    {
                      label: v.warehouseName,
                      value: v.warehouseId,
                    },
                  ]),
                );
                const { warehouseModeDataList } = record;
                const warehouse = warehouseModeDataList?.find(
                  (w) => w.warehouseId === v.warehouseId,
                );
                return (
                  <InventoryLink
                    value={warehouse?.canDeliverStock}
                    authId={authIdsMap.inventoryWarehouseQuery.canDeliverStock}
                    linkPage="可发货库存"
                    searchParams={{
                      skuId: record.skuId,
                      goodsSpuName: record.goodsSpuName,
                      goodsSkuName: record.goodsSkuName,
                      goodsSkuNo: record.goodsSkuNo,
                      warehouseId,
                      ...getFormValues(),
                    }}
                  />
                );
              },
            },
          ],
        };
      });

      // 添加合计列
      const totalHeader = [
        {
          title: '合计',
          key: 'allTotal',
          summaryKeyJoin: false,
          children: [
            {
              title: '实际库存',
              width: ColumnWidth.Number,
              key: `stock`,
              tooltips: '商品在仓库中的实物库存数量',
              render: (
                _: number,
                record: SpecificationDimensionTableListDTO,
              ) => {
                const { warehouseModeDataList = [] } = record;
                const warehouseId = getWarehouseList(
                  shouldNotShowAllHeaders,
                  showNum,
                  warehouseModeDataList,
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
              title: '成本均价',
              width: ColumnWidth.Number,
              key: `costAmount`,
              tooltips: '库存余额/实际库存',
              render: (
                _: number,
                record: SpecificationDimensionTableListDTO,
              ) => {
                return <span>{record.costAmount}</span>;
              },
            },
            {
              title: '可销售库存',
              width: ColumnWidth.Remark,
              key: `canSaleStock`,
              tooltips: {
                title: (
                  <div>
                    根据设置-系统配置-库存设置中的可销售库存配置的公式进行计算,
                    <Link onClick={goSystemConfiguration}>快速查看</Link>
                  </div>
                ),
              },
              render: (
                _: number,
                record: SpecificationDimensionTableListDTO,
              ) => {
                const { warehouseModeDataList = [] } = record;
                const warehouseId = getWarehouseList(
                  shouldNotShowAllHeaders,
                  showNum,
                  warehouseModeDataList,
                );
                return (
                  <InventoryLink
                    value={record.canSaleStock}
                    authId={authIdsMap.inventoryWarehouseQuery.canSaleStock}
                    linkPage="可销售库存"
                    searchParams={{
                      skuId: record.skuId,
                      goodsSpuName: record.goodsSpuName,
                      goodsSkuName: record.goodsSkuName,
                      goodsSkuNo: record.goodsSkuNo,
                      warehouseId,
                      ...getFormValues(),
                    }}
                    tabSearchParams={{
                      ...getWarehouseTabSearchParams(),
                    }}
                  />
                );
              },
            },
            {
              title: '可发货库存',
              width: ColumnWidth.Remark,
              key: `canDeliverStock`,
              tooltips:
                '实际库存-已审核未发货的数量，订单审核成功后将占用该数量',
              render: (
                _: number,
                record: SpecificationDimensionTableListDTO,
              ) => {
                const { warehouseModeDataList = [] } = record;
                const warehouseId = getWarehouseList(
                  shouldNotShowAllHeaders,
                  showNum,
                  warehouseModeDataList,
                );
                return (
                  <InventoryLink
                    value={record.canDeliverStock}
                    authId={authIdsMap.inventoryWarehouseQuery.canDeliverStock}
                    linkPage="可发货库存"
                    searchParams={{
                      skuId: record.skuId,
                      goodsSpuName: record.goodsSpuName,
                      goodsSkuName: record.goodsSkuName,
                      goodsSkuNo: record.goodsSkuNo,
                      warehouseId,
                      ...getFormValues(),
                    }}
                    tabSearchParams={{
                      ...getWarehouseTabSearchParams(),
                    }}
                  />
                );
              },
            },
          ],
        },
      ];

      if (groupHeader?.length) {
        groupHeader.unshift(...totalHeader);
      }

      // 检查并将 putFirstHeader 中的仓库名对应的数据移到首位
      if (putFirstHeader?.length && groupHeader) {
        putFirstHeader.forEach((warehouseName) => {
          const index = groupHeader.findIndex(
            (header) => header.title === warehouseName,
          );
          if (index !== -1) {
            // 将该仓库项移到首位
            const [warehouseHeader] = groupHeader.splice(index, 1);
            groupHeader.unshift(warehouseHeader);
          }
        });
      }

      const showColumns = shouldNotShowAllHeaders
        ? groupHeader?.slice(0, showNum + 1)
        : groupHeader;
      return showColumns;
    },
    [
      getFormValues,
      getWarehouseList,
      getWarehouseTabSearchParams,
      goSystemConfiguration,
    ],
  );

  const dynamicTotalData = useCallback((data: WarehouseModeDataListType[]) => {
    return data.reduce((acc: CommonRecord, warehouse) => {
      const warehouseId = warehouse.warehouseId; // 获取 warehouseId

      // 直接构建字段并加入到 accumulator 中
      acc[`stock-${warehouseId}`] = warehouse.stock;
      acc[`costAmount-${warehouseId}`] = warehouse.costAmount;
      acc[`canSaleStock-${warehouseId}`] = warehouse.canSaleStock;
      acc[`canDeliverStock-${warehouseId}`] = warehouse.canDeliverStock;

      return acc;
    }, {});
  }, []);

  const getWarehouseColumns = useCallback(async () => {
    const res = await mutateWarehouseSelect({
      permission: true,
      warehouseTypeList: [WarehouseTypeEnum['实物仓']],
    });

    if (res.success) {
      const { tableList = [] } = res.data || {};
      return tableList;
    } else {
      return [];
    }
  }, [mutateWarehouseSelect]);

  return {
    goSystemConfiguration,
    dynamicColumns,
    dynamicTotalData,
    getWarehouseColumns,
  };
};
