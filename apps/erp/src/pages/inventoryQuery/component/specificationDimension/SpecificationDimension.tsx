import { BizTable, ExportBusinessType } from '@slt/biz-ui';
import { inventoryQueryInfoList } from '@slt/services';
import { useSpecificationDimension } from './useSpecificationDimension';
import { ToolbarLeftTips } from '../toolbarLeftTips/ToolbarLeftTips';
import { NumberFilterType } from '../../type';
import { EnableNumberEnum, WarehouseTypeEnum } from '@slt/utils';
import { InventoryLink } from '@/components/biz';

import { authIdsMap } from '@/constants/authIds';

/** 仓库查询-规格维度 */
const InventoryWarehouseQuery = () => {
  const {
    form,
    tableRef,
    initialValues,
    summaryData,
    searchColumns,
    tableColumns,
    onValuesChange,
    onReset,
    beforeSearchData,
    getWareInfo,
  } = useSpecificationDimension();

  return (
    <>
      <BizTable
        requestConfig={{
          api: inventoryQueryInfoList(),
          beforeData: {
            beforeLabelInValueKeys: ['goodsSkuIdList', 'warehouseCategoryId'],
            beforeSearchData,
          },
          extraParams: {
            ...initialValues,
          },
        }}
        rowContextMenu={(record) => {
          return [
            {
              key: 1,
              authId: authIdsMap.inventoryQuery.bindSaleNum,
              label: (
                <InventoryLink
                  value={record.bindSaleNum}
                  authId={authIdsMap.inventoryQuery.bindSaleNum}
                  linkPage="可销售库存"
                  showText="可销占用明细"
                  searchParams={{
                    skuId: record.skuId,
                    goodsSpuName: record.goodsSpuName,
                    goodsSkuName: record.goodsSkuName,
                    goodsSkuNo: record.goodsSkuNo,
                    ...getWareInfo(),
                  }}
                />
              ),
            },
            {
              key: 2,
              authId: authIdsMap.inventoryQuery.bindDeliverNum,
              label: (
                <InventoryLink
                  value={record.bindDeliverNum}
                  authId={authIdsMap.inventoryQuery.bindDeliverNum}
                  linkPage="可发货库存"
                  showText="可发占用明细"
                  searchParams={{
                    skuId: record.skuId,
                    goodsSpuName: record.goodsSpuName,
                    goodsSkuName: record.goodsSkuName,
                    goodsSkuNo: record.goodsSkuNo,
                    ...getWareInfo(),
                  }}
                />
              ),
            },
            {
              key: 3,
              authId: authIdsMap.inventoryQuery.stock,
              label: (
                <InventoryLink
                  value={record.stock}
                  authId={authIdsMap.inventoryQuery.stock}
                  linkPage="实际库存"
                  showText="库存变动明细"
                  searchParams={{
                    skuId: record.skuId,
                    goodsSpuName: record.goodsSpuName,
                    ...getWareInfo(),
                  }}
                />
              ),
            },
          ];
        }}
        table={{
          rowSelection: false,
          tableRef,
          id: 'specificationDimensionQueryGoodsSku',
          rowKey: 'uniqueId',
          columns: tableColumns,
          wrapperClassName: 'px-sm',
        }}
        summaryData={summaryData}
        showRowIndex
        exportConfig={{
          businessType: ExportBusinessType.库存查询规格维度导出,
          authId: '2176',
          // getParams: getExportParams,
        }}
        search={{
          form,
          onValuesChange: onValuesChange,
          onReset: onReset,
          searchColumns,
          enableQuerySettings: true,
          initialValues: {
            separateWarehouse: false,
            enable: true,
            numberFilterTypeList: [NumberFilterType['不显示实际库存为0']],
            warehouseType: WarehouseTypeEnum.实物仓,
            warehouseStatus: EnableNumberEnum.启用,
          },
        }}
        toolbar={{
          left: <ToolbarLeftTips />,
        }}
      />
    </>
  );
};

export default InventoryWarehouseQuery;
