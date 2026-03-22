import { TextItemEdit } from '@/components/biz';
import {
  Form,
  InputNumber,
  inputNumberProps,
  type FormListFieldData,
  type TableColumnType,
} from '@slt/base-ui';
import type {
  InventoryOpeningDetailSkuVO,
  InventoryOpeningDetailVO,
} from '@slt/services';
import { maxInputPrice, PLACEHOLDER } from '@slt/utils';
import { inventoryDetailTableRowKey, maxInventory } from '../constants';
import { InputNumberWithAuth } from '@/components/biz/appConfigForm/formComponents/InputNumberWithAuth';

export const warehouseTableColumns: Array<
  TableColumnType<InventoryOpeningDetailVO>
> = [
  { title: '仓库', key: 'warehouseName', width: '50%' },
  {
    title: '期初总库存',
    key: 'numberInWarehouse',
    width: '50%',
    render: (numberInWarehouse) =>
      numberInWarehouse ? Number(numberInWarehouse) : PLACEHOLDER,
  },
];

export const getInventorySkuTableColumns = (p: {
  isEditing: boolean;
  selectedSkuIndex: number | undefined;
}): Array<TableColumnType<InventoryOpeningDetailSkuVO & FormListFieldData>> => {
  const { isEditing, selectedSkuIndex } = p;

  return [
    {
      title: '规格编码',
      key: 'goodsSkuNo',
      width: '25%',
      render: (_, field) => {
        return (
          <Form.Item name={[field.name, 'goodsSkuNo']} noStyle>
            <TextItemEdit request={null} isEditAble={false} copyable={false} />
          </Form.Item>
        );
      },
    },
    {
      title: '规格名称',
      key: 'goodsSkuName',
      width: '25%',
      render: (_, field) => {
        return (
          <Form.Item name={[field.name, 'goodsSkuName']} noStyle>
            <TextItemEdit request={null} isEditAble={false} copyable={false} />
          </Form.Item>
        );
      },
    },
    {
      title: '期初库存数量',
      key: 'number',
      width: '25%',
      render: (_, field) => {
        return (
          <Form.Item name={[field.name, 'number']} noStyle>
            <InputNumber
              min={0}
              max={maxInventory}
              precision={0}
              disabled={!isEditing}
              defaultValue={0}
              placeholder="请输入"
              autoFocus={field.name === selectedSkuIndex}
            />
          </Form.Item>
        );
      },
    },
    {
      title: '期初库存成本',
      key: 'cost',
      width: '25%',
      render: (_, field) => {
        return (
          <Form.Item name={[field.name, 'cost']} noStyle>
            <InputNumberWithAuth
              rowKey={`${field[inventoryDetailTableRowKey as keyof typeof field] ?? ''}`}
              min={0}
              defaultValue={0}
              max={maxInputPrice}
              disabled={!isEditing}
              placeholder="请输入"
              {...inputNumberProps.unitPrice}
            />
          </Form.Item>
        );
      },
    },
  ];
};
