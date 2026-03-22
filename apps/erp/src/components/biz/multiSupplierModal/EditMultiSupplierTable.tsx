import {
  ColumnWidth,
  Flex,
  Form,
  Input,
  LinkButton,
  msgWarn,
  Table,
  Typography,
  type FormListFieldData,
  type IOption,
  type TableColumnType,
} from '@slt/base-ui';
import { basicSupplierMerchantSelectInput } from '@slt/services';
import { SupplierSelect } from '../appConfigForm/formComponents/SupplierSelect';
import type { SkuMultiSupplierInfo } from './type';
import { useState } from 'react';

export const EditMultiSupplierTable = () => {
  const form = Form.useFormInstance<{
    list: SkuMultiSupplierInfo[];
  }>();

  const list = Form.useWatch('list', form) ?? [];

  const disableSupplierValues = list
    .filter((item) => item.supplier?.value)
    .map((item) => item.supplier!.value);

  const handleAddRow = () => {
    form.setFieldValue('list', [...list, { preset: list.length === 0 }]);
  };

  const [selectedKeys, setSelectedKeys] = useState<number[]>([]);

  const handleSetDefault = (index: number) => () => {
    const targetRecord = list[index];
    const { preset } = targetRecord ?? {};
    if (preset) {
      return;
    }

    form.setFieldValue(
      'list',
      list.map((item, i) => ({ ...item, preset: i === index })),
    );
  };

  const handleBatchDelete = () => {
    if (!selectedKeys.length) {
      msgWarn('至少选择一行');
      return;
    }

    const newList = list.filter((_, i) => !selectedKeys.includes(i));
    const existPreset = newList.some((item) => item.preset);

    if (!existPreset && newList[0]) {
      newList[0].preset = true;
    }

    form.setFieldValue('list', newList);

    setSelectedKeys([]);
  };

  const columns: TableColumnType<FormListFieldData>[] = [
    {
      title: '供应商',
      key: 'supplier',
      width: 180,
      render: (_text, _record, index) => {
        return (
          <Form.Item
            className="mb-0"
            name={[index, 'supplier']}
            rules={[{ required: true, message: '请选择供应商' }]}
          >
            <SupplierSelect
              labelInValue
              size="small"
              placeholder="请选择"
              request={basicSupplierMerchantSelectInput}
              params={{
                enable: 1,
              }}
              transformData={(data) =>
                (data as IOption[]).map((item) => ({
                  ...item,
                  disabled:
                    item.value !== list[index]?.supplier?.value &&
                    disableSupplierValues.includes(String(item.value)),
                }))
              }
            />
          </Form.Item>
        );
      },
    },
    {
      title: '供应商规格编码',
      key: 'supplierSkuNo',
      width: 200,
      render: (_text, _record, index) => {
        return (
          <Form.Item className="mb-0" name={[index, 'supplierSkuNo']}>
            <Input size="small" placeholder="请输入" maxLength={50} showCount />
          </Form.Item>
        );
      },
    },
    {
      title: '供应商商品编码',
      key: 'supplierSpuNo',
      width: 200,
      render: (_text, _record, index) => {
        return (
          <Form.Item className="mb-0" name={[index, 'supplierSpuNo']}>
            <Input size="small" placeholder="请输入" maxLength={50} showCount />
          </Form.Item>
        );
      },
    },
    {
      title: '备注',
      key: 'supplierRemark',
      width: 230,
      render: (_text, _record, index) => {
        return (
          <Form.Item className="mb-0" name={[index, 'supplierRemark']}>
            <Input
              size="small"
              placeholder="请输入"
              maxLength={200}
              showCount
            />
          </Form.Item>
        );
      },
    },
    {
      title: '操作',
      key: 'action',
      width: 70,
      fixed: 'right',
      render: (_text, _record, index) => {
        const targetRecord = list[index];
        const { preset } = targetRecord ?? {};

        return (
          <Flex>
            <Typography.Link
              disabled={preset}
              onClick={handleSetDefault(index)}
            >
              {preset ? '已默认' : '设为默认'}
            </Typography.Link>
          </Flex>
        );
      },
    },
  ];

  return (
    <Flex vertical gap={8}>
      <Flex gap={8}>
        <LinkButton sceneType="add" onClick={handleAddRow}>
          添加行
        </LinkButton>
        <LinkButton sceneType="delete" onClick={handleBatchDelete}>
          删除行
        </LinkButton>
      </Flex>
      <Form.List name="list" initialValue={[]}>
        {(fields) => {
          return (
            <Table
              id="1761796003321"
              resizableHeader={false}
              columnsSetting={false}
              pagination={false}
              scroll={{
                y: 300,
              }}
              rowKey="key"
              columns={columns}
              dataSource={fields}
              rowSelection={{
                type: 'checkbox',
                columnWidth: ColumnWidth.Checkbox,
                selectedRowKeys: selectedKeys,
                onChange: (selectedRowKeys) => {
                  setSelectedKeys(selectedRowKeys as number[]);
                },
              }}
            />
          );
        }}
      </Form.List>
    </Flex>
  );
};
