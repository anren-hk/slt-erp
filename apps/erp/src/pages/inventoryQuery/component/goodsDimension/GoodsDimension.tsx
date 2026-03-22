import { BizTable, ExportBusinessType } from '@slt/biz-ui';
import { inventoryQueryInfoList } from '@slt/services';
import { useGoodsDimension } from './useGoodsDimension';
import { ToolbarLeftTips } from '../toolbarLeftTips/ToolbarLeftTips';
import { NumberFilterType } from '../../type';
import { EnableNumberEnum, WarehouseTypeEnum } from '@slt/utils';

/** 仓库查询-商品维度 */
const GoodsDimension = () => {
  const {
    form,
    tableRef,
    initialValues,
    summaryData,
    searchColumns,
    tableColumns,
    onReset,
    beforeSearchData,
    onValuesChange,
  } = useGoodsDimension();

  return (
    <>
      <BizTable
        requestConfig={{
          api: inventoryQueryInfoList(),
          beforeData: {
            beforeSearchData,
            beforeLabelInValueKeys: ['goodsSpuIdList', 'warehouseCategoryId'],
          },
          extraParams: { ...initialValues },
        }}
        table={{
          rowSelection: false,
          tableRef,
          id: 'specificationDimensionQueryGoodsSpu',
          rowKey: 'uniqueId',
          columns: tableColumns,
          wrapperClassName: 'px-sm',
        }}
        summaryData={summaryData}
        showRowIndex
        exportConfig={{
          businessType: ExportBusinessType.库存查询商品维度导出,
          authId: '2176',
        }}
        search={{
          form,
          onValuesChange,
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

export default GoodsDimension;
