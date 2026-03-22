import { GoodsInfo } from '@/pages/order/components/goodsInfo/GoodsInfo';
import type { EditableTableProps } from '@slt/base-ui';
import { ColumnWidth, Flex } from '@slt/base-ui';
import { retainNumberFourDecimal } from '@slt/base-utils';
import type { SplitOrderSkuDetailDTO } from './types';

export const getColumns =
  (): EditableTableProps<SplitOrderSkuDetailDTO>['columns'] => {
    return [
      {
        width: 180,
        title: '商品信息',
        dataIndex: 'goodsInfo',
        key: 'goodsInfo',
        editable: false,
        render: (record) => {
          const { goodsPic, goodsName, goodsCode, skuName } = record || {};
          return (
            <GoodsInfo
              imgUrl={goodsPic}
              goodsName={goodsName}
              goodsCode={goodsCode}
              skuName={skuName}
            />
          );
        },
      },
      {
        width: ColumnWidth.RowIndex,
        title: '供应商',
        dataIndex: 'supplierName',
        key: 'supplierName',
        editable: false,
      },
      {
        width: ColumnWidth.RowIndex,
        title: '规格编码',
        dataIndex: 'skuCode',
        key: 'skuCode',
        editable: false,
      },
      {
        width: 50,
        title: '下单数量',
        dataIndex: 'goodsNum',
        key: 'goodsNum',
        editable: false,
        titleRender: () => {
          return (
            <Flex className="flex-col">
              <div>下单</div>
              <div>数量</div>
            </Flex>
          );
        },
      },
      {
        width: 50,
        title: '可销库存',
        dataIndex: 'saleInventoryNum',
        key: 'saleInventoryNum',
        editable: false,
        titleRender: () => {
          return (
            <Flex className="flex-col">
              <div>可销</div>
              <div>库存</div>
            </Flex>
          );
        },
      },
      {
        width: 60,
        title: '可拆分数量',
        dataIndex: 'splitMaxNum',
        key: 'splitMaxNum',
        editable: false,
        titleRender: () => {
          return (
            <Flex className="flex-col">
              <div>可拆分</div>
              <div>数量</div>
            </Flex>
          );
        },
      },
      {
        width: 80,
        title: '拆分数量',
        dataIndex: 'splitNum',
        key: 'splitNum',
        valueType: 'inputNumber',
        fieldProps: {
          min: 1,
          precision: 0,
        },
        formItemProps: {
          rules: [{ required: true, message: '请输入' }],
          disabledFunc: (record) => {
            return Number(record?.splitMaxNum) === 0;
          },
        },
      },
      {
        width: 80,
        title: '重量（kg）',
        dataIndex: 'weight',
        key: 'weight',
        editable: false,
        render: (record) => {
          const { singleWeight, splitMaxNum } = record || {};
          return retainNumberFourDecimal(
            Number(singleWeight) * Number(splitMaxNum),
          );
        },
      },
    ];
  };
